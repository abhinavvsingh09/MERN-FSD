
const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

const findRequest = async (id) => {
  if (!validId(id)) return null;

  return Request.findOne({
    _id: id,
    isDeleted: { $ne: true }
  }).populate("user", "name email age role")
    .populate("reviewedBy", "name email");
};

const ownerCheck = (request, req, res) => {
  const ownerId = request.user._id || request.user;

  if (ownerId.toString() !== req.user._id.toString()) {
    res.status(403).json({
      success: false,
      message: "Access denied: only the owner can edit, submit, cancel or discard this request"
    });
    return false;
  }

  return true;
};

// CREATE DRAFT
const create = async (req, res, next) => {
  try {
    const { loanType, amount, tenureMonths, purpose } = req.body;

    const request = await Request.create({
      user: req.user._id,
      loanType,
      amount,
      tenureMonths,
      purpose,
      status: "DRAFT"
    });

    res.status(201).json({
      success: true,
      message: "Draft created successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// USER REQUEST LIST
const mine = async (req, res, next) => {
  try {
    const requests = await Request.find({
      user: req.user._id,
      isDeleted: { $ne: true }
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN REQUEST LIST (NEVER INCLUDE DRAFTS)
const all = async (req, res, next) => {
  try {
    const requests = await Request.find({
      status: { $ne: "DRAFT" },
      isDeleted: { $ne: true }
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE REQUEST
const getOne = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id"
      });
    }

    const request = await findRequest(req.params.id);

    if (!request || (req.user.role === "ADMIN" && request.status === "DRAFT")) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (req.user.role === "USER" && !ownerCheck(request, req, res)) {
      return;
    }

    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE DRAFT
const update = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id"
      });
    }

    const allowed = ["loanType", "amount", "tenureMonths", "purpose"];
    const keys = Object.keys(req.body);

    if (keys.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided to update"
      });
    }

    if (keys.some((key) => !allowed.includes(key))) {
      return res.status(400).json({
        success: false,
        message: "Only loanType, amount, tenureMonths and purpose can be edited"
      });
    }

    const request = await findRequest(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!ownerCheck(request, req, res)) return;

    if (request.status !== "DRAFT") {
      return res.status(409).json({
        success: false,
        message: "Only DRAFT requests can be edited"
      });
    }

    Object.assign(request, req.body);
    await request.save();

    res.status(200).json({
      success: true,
      message: "Draft updated successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// SUBMIT DRAFT
const submit = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id"
      });
    }

    const request = await findRequest(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!ownerCheck(request, req, res)) return;

    if (request.status !== "DRAFT") {
      return res.status(409).json({
        success: false,
        message: "Only DRAFT requests can be submitted"
      });
    }

    request.status = "PENDING";
    request.submittedAt = new Date();
    await request.save();

    res.status(200).json({
      success: true,
      message: "Request submitted successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// DISCARD DRAFT
const discard = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id"
      });
    }

    const request = await findRequest(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!ownerCheck(request, req, res)) return;

    if (request.status !== "DRAFT") {
      return res.status(409).json({
        success: false,
        message: "Only DRAFT requests can be discarded"
      });
    }

    request.isDeleted = true;
    request.deletedAt = new Date();
    await request.save();

    res.status(200).json({
      success: true,
      message: "Draft discarded successfully"
    });
  } catch (error) {
    next(error);
  }
};

// CANCEL PENDING REQUEST
const cancel = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id"
      });
    }

    const request = await findRequest(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (!ownerCheck(request, req, res)) return;

    if (request.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: "Only PENDING requests can be cancelled"
      });
    }

    request.status = "CANCELLED";
    await request.save();

    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN APPROVE / REJECT
const review = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id"
      });
    }

    const request = await findRequest(req.params.id);

    if (!request || request.status === "DRAFT") {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    if (request.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: "Only PENDING requests can be approved or rejected"
      });
    }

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

    request.status = status;
    request.remarks = remarks || "";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();

    await request.save();

    res.status(200).json({
      success: true,
      message: status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  mine,
  all,
  getOne,
  update,
  submit,
  discard,
  cancel,
  review
};
