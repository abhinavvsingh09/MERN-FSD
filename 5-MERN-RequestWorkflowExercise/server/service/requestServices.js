
const Request = require("../model/requestSchema");

const createRequest = (data) => Request.create(data);

const getMyRequests = (userId) =>
  Request.find({
    user: userId,
    isDeleted: { $ne: true }
  }).sort({ createdAt: -1 });

const getAllRequests = () =>
  Request.find({
    status: { $ne: "DRAFT" },
    isDeleted: { $ne: true }
  })
    .populate("user", "name email")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });

const getRequestById = (id) =>
  Request.findOne({
    _id: id,
    isDeleted: { $ne: true }
  });

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById
};
