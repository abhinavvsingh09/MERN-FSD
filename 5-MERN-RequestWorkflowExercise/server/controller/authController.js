
const { registerUser, loginUser } = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 24 * 60 * 60 * 1000
};

const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);
    const token = generateToken(user._id);

    res.cookie("token", token, cookieOptions);
    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await loginUser(req.body.email, req.body.password);
    const token = generateToken(user._id);

    res.cookie("token", token, cookieOptions);
    res.json({
      success: true,
      message: "Login successful",
      data: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);
  res.json({ success: true, message: "Logged out successfully" });
};

const getMe = (req, res) => {
  res.json({ success: true, data: req.user });
};

module.exports = { register, login, logout, getMe };

