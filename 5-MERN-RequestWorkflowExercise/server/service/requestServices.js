
const Request = require("../model/requestSchema");

const createRequest = (data) => Request.create(data);

const getMyRequests = (userId) =>
  Request.find({ user: userId, isDeleted: false }).sort({ createdAt: -1 });

const getAllRequests = () =>
  Request.find({ isDeleted: false })
    .populate("user", "name email")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });

const getRequestById = (id) => Request.findById(id);

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById
};
