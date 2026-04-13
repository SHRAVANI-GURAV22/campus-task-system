const express = require("express");
const { registerUser, loginUser } = require("../controllers/authController");

const router = express.Router();

router.post("/register", registerUser); // ✅ should be a function
router.post("/login", loginUser);       // ✅ should be a function

module.exports = router;