const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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

    dueDate: {
      type: Date,
      required: true
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },

    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending"
    },

    source: {
      type: String,
      enum: ["manual", "ai"],
      default: "manual"
    },

    relatedDocument: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      default: null
    }
  },
  {
    timestamps: true
  }
);

taskSchema.index({ user: 1, dueDate: 1 });

module.exports = mongoose.model("Task", taskSchema);