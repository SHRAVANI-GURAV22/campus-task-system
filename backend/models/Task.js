const mongoose = require("mongoose");

/* =========================
   STEP SCHEMA
========================= */

const StepSchema = new mongoose.Schema({
  title: String,

  completed: {
    type: Boolean,
    default: false,
  },

  feedback: {
    type: String,
    default: "",
  },

  needsImprovement: {
    type: Boolean,
    default: false,
  },

  studentResponse: {
    type: String,
    default: "",
  },
});

/* =========================
   TASK SCHEMA
========================= */

const TaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: String,

    credits: {
      type: Number,
      required: true,
    },

    dueDate: String,
    applicationDeadline: Date,
    time: String,

    files: {
      type: [String],
      default: [],
    },

    department: String,

    years: {
      type: [Number],
      default: [],
    },

    isForAllYears: {
      type: Boolean,
      default: true,
    },

    isForAllStudents: {
      type: Boolean,
      default: true,
    },

    assignedStudents: {
      type: [String],
      default: [],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    applicants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    acceptedStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    /* ✅ STEP SYSTEM */
    steps: [StepSchema],

    /* ✅ AUTO PROGRESS */
    progress: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", TaskSchema);