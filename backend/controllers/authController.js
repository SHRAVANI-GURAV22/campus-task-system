const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Faculty = require("../models/Faculty");
const normalize = (str) => str?.trim().toLowerCase();

// Register user (student or faculty)
exports.registerUser = async (req, res) => {

  try {
    const { name, email, password, role, department, year } = req.body;

    // Normalize input
    const normalizedEmail = normalize(email);
    const normalizedDept = normalize(department);

    if (!normalizedEmail.endsWith("@indiraicem.ac.in")) {
      return res.status(400).json({ message: "Use college email" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    let finalRole = "student";

    if (role === "faculty") {
      // Find faculty in DB (normalized)
      const facultyInDB = await Faculty.findOne({
        email: normalizedEmail
      });

      if (!facultyInDB) {
        return res.status(400).json({ message: "You are not in the faculty list." });
      }

      // Compare departments normalized
      if (normalize(facultyInDB.department) !== normalizedDept) {
        return res.status(400).json({
          message: `Your department must be ${facultyInDB.department}`
        });
      }

      finalRole = "faculty";
    } else {
      // Students must have department and year
      if (!department || !year) {
        return res.status(400).json({
          message: "Department and Year are required for students"
        });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: finalRole,
      department,
      year: finalRole === "student" ? Number(year) : null
    });

    res.json({
      message: "User registered successfully",
      role: user.role,
      department: user.department,
      year: user.year
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

// Login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ message: "Login successful", token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};