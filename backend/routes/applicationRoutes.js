const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const auth = require("../middleware/auth");
const Application = require("../models/Application");


const {
  applyTask,
  getApplications,
  approveApplication,
  submitTask, // ✅ FIX ADDED
} = require("../controllers/applicationController");

// multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// routes
router.post("/apply", auth, upload.single("file"), applyTask);
router.get("/all", auth, getApplications);
router.put("/approve/:id", auth, approveApplication);

// ✅ CHECK IF ALREADY APPLIED
router.get("/check/:taskId", auth, async (req, res) => {
  try {
    const existing = await Application.findOne({
      taskId: req.params.taskId,
      studentEmail: req.user.email,
    });

    res.json({ applied: !!existing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ applied: false });
  }
});

// ✅ SUBMIT TASK
router.post(
  "/submit",
  auth,
  upload.array("files", 5),
  submitTask
);



module.exports = router;