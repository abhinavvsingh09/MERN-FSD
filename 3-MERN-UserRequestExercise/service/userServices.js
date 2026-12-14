
const User = require("../model/userSchema");
const Request = require("../model/Request");

const getAllUsers = async () => {
  return await User.find().select("-password");
};
const getUserById = async (id) => {
  return await User.findById(id).select("-password");
};

const updateUser = async (id, updateData) => {
  const user = await User.findById(id);

  if (!user) return null;

  Object.keys(updateData).forEach((key) => {
    user[key] = updateData[key];
  });

  await user.save();

  return user;
};

const deleteUser = async (id) => {
  const user = await User.findById(id);

  if (!user) return null;

  if (user.role === "ADMIN") {
    const error = new Error("Admin account cannot be deleted");
    error.statusCode = 403;
    throw error;
  }

  await Request.deleteMany({ user: id });

  await User.findByIdAndDelete(id);

  return user;
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
