
const jwt = require("jsonwebtoken");
const User = require("../models/userSchema");

// AUTHENTICATION
const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, please login",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Token expired, please login again",
        });
      }

      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};


const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied: ADMIN role required",
      });
    }

    next();
  };
};

// OWN PROFILE OR ADMIN
const ownProfileOrAdmin = (req, res, next) => {
  if (
    req.user.role === "ADMIN" ||
    req.user._id.toString() === req.params.id
  ) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied: you can only access your own profile",
  });
};

module.exports = {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
};
