// backend/routes/student.js
const express = require("express");
const router = express.Router();

// Example route
router.get("/dashboard", (req, res) => {
  res.send("Student dashboard works!");
});


const User = require("../models/User"); // your shared User model
const auth = require("../middleware/auth"); // JWT middleware

// GET /api/students/me
router.get("/me", auth, async (req, res) => {
  try {
    // req.user comes from auth middleware
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { name, department, year, email } = req.user;
    res.json({ name, department, year, email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
