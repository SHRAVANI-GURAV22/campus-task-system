const mongoose = require("mongoose");

const SubmissionReviewSchema = new mongoose.Schema({

  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
    required: true,
  },

  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  // 🔥 VERSION CONTROL
  versionNumber: {
    type: Number,
    default: 1,
  },

  parentSubmissionId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
  },

  file: String,
  message: String,

  status: {
    type: String,
    enum: ["submitted", "changes_requested", "approved"],
    default: "submitted",
  },

  feedback: String,

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model(
  "Submission",
  SubmissionReviewSchema
);