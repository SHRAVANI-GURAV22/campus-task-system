const mongoose = require("mongoose");
const Submission = require("../models/SubmissionReview.js");
const Application = require("../models/Application");

/* =====================================================
   CREATE / RESUBMIT (VERSIONED FIX)
===================================================== */

exports.createSubmission = async (req, res) => {
  try {
    const { taskId, studentId, message } = req.body;

    if (!message && !req.file) {
      return res.status(400).json({
        message: "Submission cannot be empty",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(taskId) ||
      !mongoose.Types.ObjectId.isValid(studentId)
    ) {
      return res.status(400).json({
        message: "Invalid IDs",
      });
    }

    // 🔥 FIND LAST VERSION
    const lastSubmission = await Submission.findOne({
      taskId,
      studentId,
    }).sort({ versionNumber: -1 });

    const newVersion = lastSubmission ? lastSubmission.versionNumber + 1 : 1;

    // 🔥 CREATE NEW VERSION (IMPORTANT FOR HISTORY)
    const submission = new Submission({
      taskId,
      studentId,
      message,
      file: req.file ? req.file.filename : null,
      status: "submitted",
      versionNumber: newVersion,
      parentSubmissionId: lastSubmission ? lastSubmission._id : null,
    });

    await submission.save();

    await Application.findOneAndUpdate(
      { taskId, studentId },
      { status: "Submitted" }
    );

    return res.status(201).json(submission);

  } catch (err) {
    console.error("CREATE ERROR:", err);
    return res.status(500).json({
      message: "Submission failed",
      error: err.message,
    });
  }
};

/* =====================================================
   REQUEST CHANGES
===================================================== */

exports.reviewSubmission = async (req, res) => {
  try {
    const { feedback } = req.body;

    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      {
        status: "changes_requested",
        feedback,
      },
      { new: true }
    );

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    await Application.findOneAndUpdate(
      {
        taskId: submission.taskId,
        studentId: submission.studentId,
      },
      { status: "Changes Requested" }
    );

    return res.json(submission);

  } catch (err) {
    console.error("REVIEW ERROR:", err);
    return res.status(500).json({
      message: "Review failed",
      error: err.message,
    });
  }
};

/* =====================================================
   APPROVE SUBMISSION
===================================================== */

exports.approveSubmission = async (req, res) => {
  try {
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    await Application.findOneAndUpdate(
      {
        taskId: submission.taskId,
        studentId: submission.studentId,
      },
      { status: "Approved" }
    );

    return res.json(submission);

  } catch (err) {
    console.error("APPROVE ERROR:", err);
    return res.status(500).json({
      message: "Approval failed",
      error: err.message,
    });
  }
};

/* =====================================================
   STUDENT TIMELINE (FIXED HISTORY)
===================================================== */

exports.getTaskSubmissions = async (req, res) => {
  try {
    const { taskId, studentId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(taskId) ||
      !mongoose.Types.ObjectId.isValid(studentId)
    ) {
      return res.status(400).json({
        message: "Invalid IDs",
      });
    }

    // 🔥 RETURN FULL HISTORY SORTED
    const submissions = await Submission.find({
      taskId,
      studentId,
    })
      .sort({ versionNumber: 1, createdAt: 1 });

    return res.json(submissions);

  } catch (err) {
    console.error("TIMELINE ERROR:", err);
    return res.status(500).json({
      message: "Failed to fetch timeline",
      error: err.message,
    });
  }
};

/* =====================================================
   FACULTY DASHBOARD
===================================================== */

exports.getFacultySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate("studentId", "name email")
      .populate("taskId", "title description")
      .sort({ createdAt: -1 });

    return res.json(submissions);

  } catch (err) {
    console.error("FACULTY ERROR:", err);
    return res.status(500).json({
      message: "Failed to load submissions",
      error: err.message,
    });
  }
};

/* =====================================================
   STUDENTS FOR TASK
===================================================== */

exports.getStudentsForTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        message: "Invalid Task ID",
      });
    }

    const submissions = await Submission.find({ taskId })
      .populate("studentId", "name email");

    const map = {};

    submissions.forEach((s) => {
      map[s.studentId._id] = {
        studentId: s.studentId._id,
        studentName: s.studentId.name,
        email: s.studentId.email,
        status: s.status,
      };
    });

    return res.json(Object.values(map));

  } catch (err) {
    console.error("STUDENT LIST ERROR:", err);
    return res.status(500).json({
      message: "Failed to fetch students",
      error: err.message,
    });
  }
};