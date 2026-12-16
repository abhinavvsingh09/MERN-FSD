
const Request = require("../model/requestSchema");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById
} = require("../service/requestServices");

const create = async (req, res, next) => {
  try {
    const request = await createRequest({
      ...req.body,
      user: req.user._id
    });
    res.status(201).json({ success: true, message: "Draft created", data: request });
  } catch (error) {
    next(error);
  }
};

const mine = async (req, res, next) => {
  try {
    const requests = await getMyRequests(req.user._id);
    res.json({ success: true, data: requests });
  } catch (error) {
    next(error);
  }
};

const all = async (req, res, next) => {
  try {
    const requests = await getAllRequests();
    res.json({ success: true, data: requests });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const request = await getRequestById(req.params.id);

    if (!request || request.isDeleted) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    if (request.status !== "DRAFT") {
      return res.status(400).json({ success: false, message: "Only drafts can be edited" });
    }

    Object.assign(request, req.body);
    await request.save();

    res.json({ success: true, message: "Draft updated", data: request });
  } catch (error) {
    next(error);
  }
};

const submit = async (req, res, next) => {
  try {
    const request = await getRequestById(req.params.id);

    if (!request || request.isDeleted || request.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.status !== "DRAFT") {
      return res.status(400).json({ success: false, message: "Only drafts can be submitted" });
    }

    request.status = "PENDING";
    request.submittedAt = new Date();
    await request.save();

    res.json({ success: true, message: "Request submitted successfully", data: request });
  } catch (error) {
    next(error);
  }
};

const discard = async (req, res, next) => {
  try {
    const request = await getRequestById(req.params.id);

    if (!request || request.isDeleted || request.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.status !== "DRAFT") {
      return res.status(400).json({ success: false, message: "Only drafts can be discarded" });
    }

    request.isDeleted = true;
    request.deletedAt = new Date();
    await request.save();

    res.json({ success: true, message: "Draft discarded." });
  } catch (error) {
    next(error);
  }
};

const cancel = async (req, res, next) => {
  try {
    const request = await getRequestById(req.params.id);

    if (!request || request.isDeleted || request.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({ success: false, message: "Only pending requests can be cancelled" });
    }

    request.status = "CANCELLED";
    await request.save();

    res.json({ success: true, message: "Request cancelled", data: request });
  } catch (error) {
    next(error);
  }
};

const review = async (req, res, next) => {
  try {
    const request = await getRequestById(req.params.id);

    if (!request || request.isDeleted) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({ success: false, message: "Only pending requests can be reviewed" });
    }

    const { status, remarks } = req.body;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid review status" });
    }

    if (status === "REJECTED" && !remarks?.trim()) {
      return res.status(400).json({ success: false, message: "Remarks are required for rejection" });
    }

    request.status = status;
    request.remarks = remarks || "";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();

    await request.save();

    res.json({ success: true, message: `Request ${status.toLowerCase()}`, data: request });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, mine, all, update, submit, discard, cancel, review };
