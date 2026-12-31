
const Document = require("../models/Document");
const ReminderSuggestion = require("../models/ReminderSuggestion");
const fs = require("fs");

const {
  indexDocumentFile,
  deleteIndexedDocument
} = require("../services/aiService");

const uploadDocument = async (req, res) => {
  let document;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a document"
      });
    }

    document = await Document.create({
      user: req.userId,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      category: req.body.category || "general",
      status: "processing"
    });

    try {
      const result = await indexDocumentFile(
        document.filePath,
        document.originalName,
        document._id.toString()
      );

      document.status = "processed";
      await document.save();

      let savedSuggestions = 0;

      try {
        const suggestions = result.reminder_suggestions || [];

        const existingSuggestions = await ReminderSuggestion.find({
          user: req.userId,
          document: document._id
        }).select("title date");

        const existingKeys = new Set(
          existingSuggestions.map(item =>
            `${item.title.trim().toLowerCase()}_${item.date}`
          )
        );

        const newSuggestions = suggestions
          .filter(item => {
            if (!item.title || !item.date) return false;

            const key =
              `${item.title.trim().toLowerCase()}_${item.date}`;

            if (existingKeys.has(key)) return false;

            existingKeys.add(key);
            return true;
          })
          .map(item => ({
            user: req.userId,
            document: document._id,
            title: item.title,
            description: item.description || "",
            date: item.date,
            time: item.time || "09:00",
            timeIsEstimated: item.timeIsEstimated ?? true,
            status: "pending"
          }));

        if (newSuggestions.length > 0) {
          await ReminderSuggestion.insertMany(newSuggestions);
          savedSuggestions = newSuggestions.length;
        }
      } catch (suggestionError) {
        console.error(
          "Reminder suggestion saving error:",
          suggestionError
        );
      }

      return res.status(201).json({
        message: "Document uploaded and indexed successfully",
        document,
        indexingResult: result,
        reminderSuggestionsSaved: savedSuggestions
      });

    } catch (indexError) {
      console.error(
        "Document indexing failed:",
        indexError.response?.data || indexError.message
      );

      document.status = "failed";
      await document.save();

      return res.status(201).json({
        message: "Document uploaded, but AI indexing failed",
        document,
        indexingError:
          indexError.response?.data || indexError.message
      });
    }

  } catch (error) {
    console.error("Upload error:", error);

    if (req.file && !document) {
      fs.unlink(req.file.path, () => {});
    }

    return res.status(500).json({
      message: "Document upload failed",
      error: error.message
    });
  }
};

const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find({
      user: req.userId
    }).sort({ createdAt: -1 });

    return res.status(200).json({ documents });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch documents",
      error: error.message
    });
  }
};

const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found"
      });
    }

    return res.status(200).json({ document });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch document",
      error: error.message
    });
  }
};

const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found"
      });
    }

    await deleteIndexedDocument(document._id.toString());

    await ReminderSuggestion.deleteMany({
      document: document._id,
      user: req.userId
    });

    if (document.filePath && fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    await document.deleteOne();

    return res.status(200).json({
      message: "Document, indexed data and reminder suggestions deleted successfully"
    });

  } catch (error) {
    console.error("Delete document error:", error);

    return res.status(500).json({
      message: "Failed to delete document",
      error: error.message
    });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  deleteDocument
};
