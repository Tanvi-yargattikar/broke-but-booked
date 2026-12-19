
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Forgot password - request reset email
router.post("/forgot-password", forgotPassword);

// Reset password - submit new password
router.post("/reset-password/:token", resetPassword);

// Get logged-in user
router.get("/me", protect, getMe);

module.exports = router;
