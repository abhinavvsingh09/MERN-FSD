
const Request = require("../model/Request");
const mongoose = require("mongoose");

// Helper: Format validation errors
const getValidationErrors = (error) => {
  return Object.values(error.errors || {}).map((e) => e.message);
};

// Create a new loan request
exports.createRequest = async (req, res) => {
  try {
    const { loanType, amount, tenureMonths, purpose } = req.body;

    const request = await Request.create({
      user: req.user.id,
      loanType,
      amount,
      tenureMonths,
      purpose,
    });

    return res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: request,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: getValidationErrors(error),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get logged-in user's requests
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ user: req.user.id })
      .populate("user", "name email role")
      .populate("reviewedBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get a single request
exports.getRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id",
      });
    }

    const request = await Request.findById(id)
      .populate("user", "name email role")
      .populate("reviewedBy", "name email");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    const isOwner = request.user._id.equals(req.user.id);
    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Access denied: you can only access your own requests",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: request,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update a pending loan request
exports.updateRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const allowedFields = ["loanType", "amount", "tenureMonths", "purpose"];

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id",
      });
    }

    const keys = Object.keys(req.body);

    if (keys.some((key) => !allowedFields.includes(key))) {
      return res.status(400).json({
        success: false,
        message:
          "Only loanType, amount, tenureMonths and purpose can be edited",
      });
    }

    if (keys.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided to update",
      });
    }

    const request = await Request.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (!request.user.equals(req.user.id)) {
      return res.status(403).json({
        success: false,
        message:
          "Access denied: only the owner can edit or cancel this request",
      });
    }

    if (request.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: `Request is already ${request.status} and cannot be changed`,
      });
    }

    Object.assign(request, req.body);
    await request.save();

    return res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: request,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: getValidationErrors(error),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Cancel a pending loan request
exports.cancelRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id",
      });
    }

    const request = await Request.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (!request.user.equals(req.user.id)) {
      return res.status(403).json({
        success: false,
        message:
          "Access denied: only the owner can edit or cancel this request",
      });
    }

    if (request.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: `Request is already ${request.status} and cannot be changed`,
      });
    }

    request.status = "CANCELLED";
    await request.save();

    return res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: request,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Admin: Get all loan requests
exports.getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate("user", "name email role")
      .populate("reviewedBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Admin: Approve or reject a request
exports.updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id",
      });
    }

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be APPROVED or REJECTED",
      });
    }

    if (
      status === "REJECTED" &&
      (typeof remarks !== "string" || !remarks.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Remarks are required when rejecting a request",
      });
    }

    const request = await Request.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: `Request is already ${request.status} and cannot be changed`,
      });
    }

    request.status = status;
    request.reviewedBy = req.user.id;
    request.reviewedAt = new Date();
    request.remarks = typeof remarks === "string" ? remarks.trim() : "";

    await request.save();

    return res.status(200).json({
      success: true,
      message:
        status === "APPROVED"
          ? "Request approved successfully"
          : "Request rejected successfully",
      data: request,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
