
const User = require("../model/userSchema");
const Request = require("../model/Request");
const mongoose = require("mongoose");

// Admin: Get all requests belonging to a specific user
exports.getUserRequests = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const requests = await Request.find({ user: id })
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
