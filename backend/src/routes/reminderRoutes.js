
const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder
} = require("../controllers/reminderController");

const {
  getSuggestions,
  approveSuggestion,
  dismissSuggestion
} = require("../controllers/reminderSuggestionController");

const router = express.Router();

router.use(protect);

router.get("/suggestions", getSuggestions);
router.post("/suggestions/:id/approve", approveSuggestion);
router.post("/suggestions/:id/dismiss", dismissSuggestion);

router.get("/", getReminders);
router.post("/", createReminder);
router.put("/:id", updateReminder);
router.delete("/:id", deleteReminder);

module.exports = router;
