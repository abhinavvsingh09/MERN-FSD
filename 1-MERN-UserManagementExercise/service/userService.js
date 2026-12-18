
const User = require("../model/userSchema");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");


const addUser = async (userData) => {
  const data = { ...userData };

  if (data.password !== undefined) {
    if (
      typeof data.password !== "string" ||
      data.password.length < 8
    ) {
      const error = new Error(
        "Password must be at least 8 characters"
      );
      error.statusCode = 400;
      throw error;
    }

    data.password = await bcrypt.hash(data.password, 10);
  }

  const user = await User.create(data);

  const result = user.toObject();
  delete result.password;

  return result;
};


const getAllUsers = async () => {
  const users = await User.find().select("-password");
  return users;
};

const getAUser = async (userId) => {
  if (!mongoose.isValidObjectId(userId)) {
    const error = new Error("Invalid user ID");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(userId).select("-password");

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

const updateUser = async (userId, updateData) => {
  if (!mongoose.isValidObjectId(userId)) {
    const error = new Error("Invalid user ID");
    error.statusCode = 400;
    throw error;
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    const error = new Error("Request body cannot be empty");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const data = { ...updateData };

 if (data.password !== undefined) {
  if (typeof data.password !== "string" || data.password.length < 8) {
    const error = new Error("Password must be at least 8 characters");
    error.statusCode = 400;
    throw error;
  }

  data.password = await bcrypt.hash(data.password, 10);
}

  Object.keys(data).forEach((key) => {
    if (["name", "email", "password", "age", "role"].includes(key)) {
      user.set(key, data[key]);
    }
  });

  await user.save();

  const result = user.toObject();
  delete result.password;

  return result;
};

const deleteUser = async (userId) => {
  if (!mongoose.isValidObjectId(userId)) {
    const error = new Error("Invalid user ID");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findByIdAndDelete(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

module.exports = {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser
};
