const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload"); // <-- your upload.js
const { uploadFacultyList, getAllFaculty } = require("../controllers/facultyController");

// Upload faculty list (Admin)
router.post("/upload", upload.single("file"), uploadFacultyList);

// Optional: Get all faculty
router.get("/all", getAllFaculty);

module.exports = router;