
const express = require("express");
const router = express.Router();

const {
  createRequest,
  getMyRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  getAllRequests,
  updateRequestStatus
} = require("../controller/requestController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// USER routes
router.post("/", protect, authorizeRoles("USER"), createRequest);
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);
router.patch("/:id", protect, authorizeRoles("USER"), updateRequest);
router.patch("/:id/cancel", protect, authorizeRoles("USER"), cancelRequest);

// ADMIN routes
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);
router.patch("/:id/status", protect, authorizeRoles("ADMIN"), updateRequestStatus);

// USER and ADMIN
router.get("/:id", protect, getRequestById);

module.exports = router;
