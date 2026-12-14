
const express = require("express");
const router = express.Router();

const {
  getUserRequests
} = require("../controller/adminUserController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// ADMIN: Get requests belonging to a user
router.get("/:id/requests", protect, authorizeRoles("ADMIN"), getUserRequests);

module.exports = router;
