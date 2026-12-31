const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    originalName: {
      type: String,
      required: true,
      trim: true
    },

    storedName: {
      type: String,
      required: true
    },

    filePath: {
      type: String,
      required: true
    },

    mimeType: {
      type: String,
      required: true
    },

    fileSize: {
      type: Number,
      required: true
    },

    category: {
      type: String,
      enum: [
        "general",
        "bills",
        "receipts",
        "insurance",
        "warranty",
        "legal",
        "personal",
        "other"
      ],
      default: "general"
    },

    status: {
      type: String,
      enum: ["uploaded", "processing", "processed", "failed"],
      default: "uploaded"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Document", documentSchema);