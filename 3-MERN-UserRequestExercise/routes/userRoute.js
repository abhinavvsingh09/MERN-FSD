
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
} = require("../controller/userController");

const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
} = require("../middleware/authMiddleware");

// ADMIN only
router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);

// Own profile or ADMIN
router.get("/:id", protect, ownProfileOrAdmin, getUser);

router.patch("/:id", protect, ownProfileOrAdmin, updateUser);

// ADMIN only
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;
