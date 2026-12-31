const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  getAIHealth,
  indexDocument,
  askDocuments,
  chatWithAgent
} = require("../controllers/aiController");

const router = express.Router();

router.get("/health", getAIHealth);

router.post(
  "/documents/:documentId/index",
  protect,
  indexDocument
);

router.post("/ask", protect, askDocuments);
router.post("/agent/chat", protect, chatWithAgent);
module.exports = router;