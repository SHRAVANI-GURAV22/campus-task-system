const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth");
const upload = require("../middleware/upload");

const {
  createTask,
  getMyTasks,
  getTasksForStudent,
  deleteTask,
  updateTask,
  getTaskById,
  applyTask,
  acceptStudent,
  getStudentMyTasks,
  uploadTaskFile,
  addStep,
  getSteps,
  toggleStep,
  deleteStep,
  addStepFeedback,
  addStepResponse,
  
} = require("../controllers/taskController");

/* TASKS */

router.post("/create", authMiddleware, upload.array("files", 5), createTask);

router.get("/mytasks", authMiddleware, getMyTasks);
router.get("/student", authMiddleware, getTasksForStudent);
router.get("/student/mytasks", authMiddleware, getStudentMyTasks);



router.put("/update/:id", authMiddleware, updateTask);
router.delete("/delete/:id", authMiddleware, deleteTask);

/* APPLY */

router.post("/apply/:id", authMiddleware, applyTask);
router.post("/accept", authMiddleware, acceptStudent);

/* FILES */

router.post(
  "/upload",
  authMiddleware,
  upload.array("files", 5),
  uploadTaskFile
);

/* STEPS */

router.post("/:taskId/steps", authMiddleware, addStep);
router.get("/:taskId/steps", authMiddleware, getSteps);
router.patch("/:taskId/steps/:stepId", authMiddleware, toggleStep);
router.delete("/:taskId/steps/:stepId", deleteStep);

/* FEEDBACK */

router.post(
  "/:taskId/steps/:stepId/feedback",
  authMiddleware,
  addStepFeedback
);

router.post(
  "/:taskId/steps/:stepId/response",
  authMiddleware,
  addStepResponse
);

/* PROGRESS */


router.get("/:id", authMiddleware, getTaskById);
module.exports = router;