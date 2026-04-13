const Task = require("../models/Task");
const User = require("../models/User");
const mongoose = require("mongoose");
const Application = require("../models/Application");


// ======================================================
// CREATE TASK
// ======================================================

exports.createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      credits,
      dueDate,
      applicationDeadline,
      time,
      department,
      years,
      isForAllStudents,
      assignedStudents,
    } = req.body;

    // ✅ FIX 1: multiple files support (instead of single file)
    let files = req.files ? req.files.map(file => file.filename) : [];

    // ✅ FIX 2: correct validation (credits can be 0)
    if (!title || !description || credits === undefined) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // ✅ FIX 3: safe JSON parse (prevents crash)
    let parsedYears = [];
    try {
      parsedYears = years ? JSON.parse(years).map(Number) : [];
    } catch (err) {
      parsedYears = [];
    }

    // safe assigned students
    const parsedStudents = assignedStudents
      ? assignedStudents.split(",").map(e => e.trim())
      : [];

    const task = new Task({
      title,
      description,
      credits: Number(credits),
      dueDate,
      applicationDeadline: applicationDeadline
        ? new Date(applicationDeadline)
        : null,
      time,

      // ✅ FIX 4: department safety
      department: department && department !== "All" ? department : "",

      years: parsedYears,
      isForAllYears: parsedYears.length === 0,
      isForAllStudents: isForAllStudents === "true",
      assignedStudents: parsedStudents,

      createdBy: req.user._id,

      // FIXED FIELD
      files,
    });

    const savedTask = await task.save();

    res.status(201).json(savedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Task creation failed" });
  }
};


// ======================================================
// GET MY TASKS
// ======================================================

exports.getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      createdBy: req.user._id,
    })
      .sort({ createdAt: -1 })
      .populate("createdBy", "name profilePic department")
      .lean();

    const formatted = tasks.map((task) => ({
      _id: task._id,
      title: task.title,
      description: task.description,
      credits: task.credits,
      dueDate: task.dueDate,
      applicationDeadline: task.applicationDeadline,
      time: task.time,
      department: task.department,
      years: task.years,
      steps: task.steps || [],
      progress: task.progress || 0,
      createdBy: task.createdBy,

      // ✅ IMPORTANT FIX
      files: Array.isArray(task.files) ? task.files : [],
    }));

    return res.status(200).json(formatted);

  } catch (err) {
    console.error("GET MY TASKS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch tasks" });
  }
};
// ======================================================
// STUDENT TASKS
// ======================================================

exports.getTasksForStudent = async (req, res) => {
  try {
    const user = req.user;

    const department = user.department || "";
    const year = user.year ? Number(user.year) : null;
    const email = user.email;

    const tasks = await Task.find({
      $or: [
        { isForAllStudents: false, assignedStudents: { $in: [email] } },
        {
          isForAllStudents: true,
          $and: [
            { $or: [{ department: "" }, { department }] },
            ...(year !== null
              ? [{ $or: [{ isForAllYears: true }, { years: { $in: [year] } }] }]
              : []),
          ],
        },
      ],
    }).populate("createdBy", "name profilePic department");

    res.json(tasks || []);
  } catch (err) {
    res.status(500).json([]);
  }
};


// ======================================================
// GET TASK BY ID
// ======================================================

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("createdBy", "name profilePic department");

    if (!task) return res.status(404).json({ message: "Task not found" });

    const total = task.steps?.length || 0;
    const completed = task.steps?.filter(s => s.completed).length || 0;

    const progress =
      total === 0 ? 0 : Math.round((completed / total) * 100);

    res.json({
      ...task.toObject(),
      progress,
    });

  } catch {
    res.status(500).json({ message: "Error fetching task" });
  }
};


// ======================================================
// APPLY TASK
// ======================================================

exports.applyTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.applicants.includes(req.user._id))
      return res.status(400).json({ message: "Already applied" });

    task.applicants.push(req.user._id);

    await task.save();

    res.json({ message: "Applied successfully" });

  } catch {
    res.status(500).json({ message: "Apply failed" });
  }
};


// ======================================================
// ACCEPT STUDENT
// ======================================================


const Notification = require("../models/Notification");

exports.acceptStudent = async (req, res) => {
  try {
    const { taskId, studentId } = req.body;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // add student if not already accepted
    if (!task.acceptedStudents.includes(studentId)) {
      task.acceptedStudents.push(studentId);
    }

    await task.save();

    // ================================
    // 🔔 SAVE NOTIFICATION IN DB
    // ================================
    const notification = await Notification.create({
      userId: studentId,
      title: "Task Accepted 🎉",
      message: `You have been accepted for task: ${task.title}`,
      type: "TASK",
    });

    // ================================
    // ⚡ REAL-TIME SOCKET EMIT
    // ================================
    const io = req.app.get("io");

    io.to(studentId).emit("receiveNotification", notification);

    res.json({
      message: "Student accepted successfully",
      notification,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// ======================================================
// STUDENT MY TASKS
// ======================================================

exports.getStudentMyTasks = async (req, res) => {
  try {
    const userEmail = req.user.email;

    // ✅ Get student's applications
    const applications = await Application.find({
      studentEmail: userEmail,
    });

    const taskIds = applications.map(a => a.taskId);

    // ✅ Get tasks + professor details
    const tasks = await Task.find({
      _id: { $in: taskIds },
    }).populate("createdBy", "name profilePic email");

    const result = tasks.map(task => {

      const total = task.steps?.length || 0;
      const completed =
        task.steps?.filter(s => s.completed).length || 0;

      const progress =
        total === 0 ? 0 : Math.round((completed / total) * 100);

      const app = applications.find(
        a => a.taskId.toString() === task._id.toString()
      );

      let status = "applied";
      if (app?.status === "Approved") status = "accepted";
      if (app?.status === "Submitted") status = "submitted";

      return {
        _id: task._id,
        title: task.title,
        description: task.description,
        steps: task.steps || [],
        progress,

        // ✅ IMPORTANT
        faculty: task.createdBy,

        // ✅ useful later
        applicationId: app?._id,

        status,

        files: task.files || [],
      };
    });

    res.json(result);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// STEP FUNCTIONS (UNCHANGED)
// ======================================================

exports.addStep = async (req, res) => {
  const task = await Task.findById(req.params.taskId);

  if (!task.steps) task.steps = [];

  task.steps.push({
    title: req.body.title,
    completed: false,
  });

  await task.save();

  res.json({ message: "Step added" });
};

exports.getSteps = async (req, res) => {
  const task = await Task.findById(req.params.taskId);

  res.json({
    steps: task.steps,
    progress: task.progress,
  });
};
exports.toggleStep = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const step = task.steps?.id(req.params.stepId);
    if (!step) return res.status(404).json({ message: "Step not found" });

    step.completed = !step.completed;

    const total = task.steps.length;
    const completed = task.steps.filter(s => s.completed).length;

    task.progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    await task.save();

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.addStepFeedback = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const step = task.steps?.id(req.params.stepId);
    if (!step) return res.status(404).json({ message: "Step not found" });

    step.feedback = req.body.feedback;
    step.needsImprovement = req.body.needsImprovement;

    await task.save();

    res.json({ message: "Feedback updated" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.addStepResponse = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const step = task.steps?.id(req.params.stepId);
    if (!step) return res.status(404).json({ message: "Step not found" });

    step.studentResponse = req.body.response;

    await task.save();

    res.json({ message: "Response saved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.uploadTaskFile = async (req, res) => {
  try {
    const files = req.files.map(file => file.filename);

    res.json({
      message: "Files uploaded",
      files,
    });
  } catch (error) {
    res.status(500).json({ message: "Upload failed" });
  }
};
// ======================================================
// UPDATE TASK (FIX)
// ======================================================
exports.updateTask = async (req, res) => {
  try {
    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Update failed" });
  }
};
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
};
exports.deleteStep = async (req, res) => {
  try {
    const { taskId, stepId } = req.params;

    const task = await Task.findById(taskId);

    task.steps = task.steps.filter(
      step => step._id.toString() !== stepId
    );

    await task.save();

    res.json({ message: "Step deleted" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};