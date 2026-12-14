
const User = require("../model/userSchema");
const Request = require("../model/Request");
const mongoose = require("mongoose");

// Get requests belonging to a particular user
exports.getUserRequests = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id"
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const requests = await Request.find({ user: id })
      .populate("user", "name email role")
      .populate("reviewedBy", "name email");

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

