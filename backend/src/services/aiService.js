const axios = require("axios");
const fs = require("fs");
const FormData = require("form-data");

const aiClient = axios.create({
  baseURL: process.env.AI_SERVICE_URL || "http://127.0.0.1:8000",
  timeout: 120000
});

const checkAIService = async () => {
  const response = await aiClient.get("/health");
  return response.data;
};

const indexDocumentFile = async (filePath, filename, documentId) => {
  const form = new FormData();

  form.append("file", fs.createReadStream(filePath), {
    filename
  });

  form.append("document_id", documentId);

  const response = await aiClient.post(
    "/documents/index",
    form,
    {
      headers: form.getHeaders(),
      maxBodyLength: Infinity
    }
  );

  return response.data;
};

const askDocuments = async (question, top_k = 3) => {
  const response = await aiClient.post("/documents/ask", {
    question,
    top_k
  });

  return response.data;
};

const sendAgentMessage = async (message, authCookie, threadId) => {
  const response = await aiClient.post(
    "/agent/chat",
    {
      message,
      thread_id: threadId
    },
    {
      headers: {
        Cookie: authCookie
      }
    }
  );

  return response.data;
};
const deleteIndexedDocument = async (documentId) => {
  const response = await aiClient.delete(
    `/documents/${documentId}`
  );

  return response.data;
};


module.exports = {
  checkAIService,
  indexDocumentFile,
  askDocuments,
    sendAgentMessage,
  deleteIndexedDocument
};