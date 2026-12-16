
const User = require("../model/userSchema");

const registerUser = async (data) => {
  const existing = await User.findOne({ email: data.email });
  if (existing) throw new Error("Email already registered");

  return User.create(data);
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    throw new Error("Invalid email or password");
  }

  return user;
};

module.exports = { registerUser, loginUser };
