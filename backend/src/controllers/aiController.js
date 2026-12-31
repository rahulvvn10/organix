
const Document = require("../models/Document");

const {
  checkAIService,
  indexDocumentFile,
  askDocuments: askDocumentsService,
  sendAgentMessage
} = require("../services/aiService");

const getAIHealth = async (req, res) => {
  try {
    const result = await checkAIService();

    return res.status(200).json({
      message: "AI service connected successfully",
      aiService: result
    });
  } catch (error) {
    console.error(
      "AI Health Error:",
      error.response?.data || error.message
    );

    return res.status(503).json({
      message: "Unable to connect to AI service",
      error: error.response?.data || error.message
    });
  }
};

const indexDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.documentId,
      user: req.userId
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found"
      });
    }

    document.status = "processing";
    await document.save();

    const result = await indexDocumentFile(
      document.filePath,
      document.originalName,
      document._id.toString()
    );

    document.status = "processed";
    await document.save();

    return res.status(200).json({
      message: "Document indexed successfully",
      documentId: document._id,
      result
    });

  } catch (error) {
    console.error(
      "Document Indexing Error:",
      error.response?.data || error.message
    );

    await Document.findOneAndUpdate(
      {
        _id: req.params.documentId,
        user: req.userId
      },
      { status: "failed" }
    );

    return res.status(503).json({
      message: "Document indexing failed",
      error: error.response?.data || error.message
    });
  }
};

const askDocuments = async (req, res) => {
  try {
    const { question, top_k = 3 } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        message: "Question is required"
      });
    }

    const result = await askDocumentsService(
      question.trim(),
      top_k
    );

    return res.status(200).json(result);

  } catch (error) {
    console.error(
      "Document Chat Error:",
      error.response?.data || error.message
    );

    return res.status(503).json({
      message: "Unable to generate an answer",
      error: error.response?.data || error.message
    });
  }
};

const chatWithAgent = async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Message is required"
      });
    }

    if (!conversationId) {
      return res.status(400).json({
        message: "Conversation ID is required"
      });
    }

    const authCookie = req.headers.cookie;

    const threadId = `user:${req.userId}:${conversationId}`;

    const result = await sendAgentMessage(
      message.trim(),
      authCookie,
      threadId
    );

    return res.status(200).json(result);

  } catch (error) {
    console.error(
      "Agent Error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      message: "Failed to communicate with AI agent",
      error: error.response?.data || error.message
    });
  }
};

module.exports = {
  getAIHealth,
  indexDocument,
  askDocuments,
  chatWithAgent
};
