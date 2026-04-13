const jwt = require("jsonwebtoken");
const User = require("../models/User"); // 🔥 ADD THIS

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "No token" });
    }

    console.log("AUTH HEADER:", authHeader);

    const token = authHeader.split(" ")[1];
    console.log("EXTRACTED TOKEN:", token);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("DECODED:", decoded);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;

    next();
  } catch (err) {
    console.log("JWT ERROR:", err.message); // 🔥 ADD THIS
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = authMiddleware;