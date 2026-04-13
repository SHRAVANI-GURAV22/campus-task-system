const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
    required: true,
  },

  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  studentName: {
    type: String,
    required: true,
    trim: true,
  },

  studentEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },

  proposal: {
    type: String,
    required: true,
  },

  portfolio: String,

  file: String,

  submission: {
    text: String,
    files: [String],
    submittedAt: Date,
  },

  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected", "Submitted", "Completed"],
    default: "Pending",
  },
}, { timestamps: true });

//duplicate
applicationSchema.index(
  { taskId: 1, studentEmail: 1 },
  { unique: true }
);

module.exports = mongoose.model("Application", applicationSchema);