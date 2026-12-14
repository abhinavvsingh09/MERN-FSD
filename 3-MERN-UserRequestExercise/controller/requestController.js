
const Request = require("../model/Request");

// Create a new loan request
exports.createRequest = async (req, res) => {
  try {
    const { loanType, amount, tenureMonths, purpose } = req.body;

    const request = await Request.create({
      user: req.user.id,
      loanType,
      amount,
      tenureMonths,
      purpose
    });

    res.status(201).json({
      success: true,
      message: "Loan request created successfully",
      request
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get logged-in user's requests
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ user: req.user.id })
      .populate("user", "name email role")
      .populate("reviewedBy", "name email");

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get a single request
exports.getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate("user", "name email role")
      .populate("reviewedBy", "name email");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    const isOwner = request.user._id.equals(req.user.id);
    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this request"
      });
    }

    res.status(200).json({
      success: true,
      request
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Update a pending loan request
exports.updateRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!request.user.equals(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this request"
      });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be updated"
      });
    }

    const allowedFields = [
      "loanType",
      "amount",
      "tenureMonths",
      "purpose"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        request[field] = req.body[field];
      }
    });

    await request.save();

    res.status(200).json({
      success: true,
      message: "Request updated successfully",
      request
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Cancel a pending loan request
exports.cancelRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!request.user.equals(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this request"
      });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be cancelled"
      });
    }

    request.status = "CANCELLED";
    await request.save();

    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      request
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Admin: Get all loan requests
exports.getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate("user", "name email role")
      .populate("reviewedBy", "name email");

    res.status(200).json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin: Approve or reject a pending request
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be APPROVED or REJECTED"
      });
    }

    if (status === "REJECTED" && !remarks?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Remarks are required when rejecting a request"
      });
    }

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be reviewed"
      });
    }

    request.status = status;
    request.reviewedBy = req.user.id;
    request.reviewedAt = new Date();
    request.remarks = remarks?.trim() || "";

    await request.save();

    res.status(200).json({
      success: true,
      message: `Request ${status.toLowerCase()} successfully`,
      request
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
