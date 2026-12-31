
const mongoose = require("mongoose");

const reminderSuggestionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    date: {
      type: String,
      required: true
    },
    time: {
      type: String,
      default: "09:00"
    },
    timeIsEstimated: {
      type: Boolean,
      default: true
    },
    status: {
      type: String,
      enum: ["pending", "approved", "dismissed"],
      default: "pending"
    },
    reminder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reminder",
      default: null
    }
  },
  { timestamps: true }
);

reminderSuggestionSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model(
  "ReminderSuggestion",
  reminderSuggestionSchema
);
