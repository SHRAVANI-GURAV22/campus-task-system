const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const submissionController = require("../controllers/submissionController");
const authMiddleware = require("../middleware/auth");

/* ================= CREATE ================= */

router.post(
  "/submit",
  authMiddleware,
  upload.single("file"),
  submissionController.createSubmission
);

/* ================= REVIEW ================= */

router.patch(
  "/review/:id",
  authMiddleware,
  submissionController.reviewSubmission
);

/* ================= APPROVE ================= */

router.patch(
  "/approve/:id",
  authMiddleware,
  submissionController.approveSubmission
);

/* ================= TIMELINE ================= */

router.get(
  "/task/:taskId/student/:studentId",
  authMiddleware,
  submissionController.getTaskSubmissions
);

/* ================= FACULTY DASHBOARD ================= */

router.get(
  "/faculty",
  authMiddleware,
  submissionController.getFacultySubmissions
);
router.get(
  "/task/:taskId/students",
  authMiddleware,
  submissionController.getStudentsForTask
);

module.exports = router;