const express = require("express");

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  createAITask
} = require("../controllers/taskController");

const protect  = require("../middleware/authMiddleware");
const verifyAIService = require("../middleware/serviceAuth");

const router = express.Router();

router.use(protect);

router.post("/", createTask);
router.get("/", getTasks);
router.get("/:id", getTaskById);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

router.post("/ai", verifyAIService, createAITask);

module.exports = router;