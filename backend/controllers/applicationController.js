const Application = require("../models/Application");

// ✅ APPLY TASK
exports.applyTask = async (req, res) => {
  try {
    const { taskId, proposal, portfolio } = req.body;

    // 🔥 GET FROM AUTH (NOT FRONTEND)
    const studentName = req.user.name;
    const studentEmail = req.user.email;

    // 🚨 CHECK IF ALREADY APPLIED
    const existing = await Application.findOne({
      taskId,
      studentEmail,
    });

    if (existing) {
      return res.status(400).json({
        message: "You have already applied for this task",
      });
    }

    // 🚨 VALIDATION
    if (!taskId || !studentName || !studentEmail || !proposal) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const newApplication = new Application({
      taskId,
      studentName,
      studentEmail,
      proposal,
      portfolio: portfolio || "",
      file: req.file ? req.file.filename : "",
      status: "Pending",
    });

    await newApplication.save();

    res.json({ message: "Task Applied Successfully" });

  } catch (err) {
    console.error("🔥 APPLY ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ GET ALL APPLICATIONS
exports.getApplications = async (req, res) => {
  try {
    const teacherId = req.user._id;

    const Task = require("../models/Task");

    // 1️⃣ Get all tasks created by this teacher
    const myTasks = await Task.find({ createdBy: teacherId }).select("_id");

    const myTaskIds = myTasks.map(t => t._id);

    // 2️⃣ Get applications ONLY for those tasks
    const applications = await Application.find({
      taskId: { $in: myTaskIds }
    }).populate("taskId");

    res.json(applications);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching applications" });
  }
};

// ✅ APPROVE APPLICATION
exports.approveApplication = async (req, res) => {
  try {
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status: "Approved" },
      { new: true }
    );

    res.json({
      message: "Application Approved",
      application,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error approving application",
      error: err.message,
    });
  }
};
exports.submitTask = async (req, res) => {
  try {
    const { taskId } = req.body;

    const application = await Application.findOne({
      taskId,
      studentEmail: req.user.email,
    });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    const files = req.files ? req.files.map(f => f.filename) : [];

    application.submission = {
      text: req.body.text,
      files: files,
      submittedAt: new Date(),
    };

    application.status = "Submitted";

    await application.save();

    res.json({ message: "Submitted successfully" });

  } catch (err) {
    res.status(500).json({ message: "Submission failed" });
  }
};