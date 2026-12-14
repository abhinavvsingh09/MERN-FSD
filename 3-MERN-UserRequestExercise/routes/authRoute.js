
const express = require("express");
const router = express.Router();

const {
  register,
  login,
  logout,
  me,
} = require("../controller/authController");

const { protect } = require("../middleware/authMiddleware");

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.post("/logout", protect, logout);
router.get("/me", protect, me);

module.exports = router;
