
const User = require("../models/userSchema");

// Register user
const registerUser = async (userData) => {
  const user = new User({
    name: userData.name,
    email: userData.email,
    password: userData.password,
    age: userData.age,
    role: "USER",
  });

  return await user.save();
};

// Find user by email
const findUserByEmail = async (email) => {
  return await User.findOne({ email }).select("+password");
};

module.exports = {
  registerUser,
  findUserByEmail,
};
