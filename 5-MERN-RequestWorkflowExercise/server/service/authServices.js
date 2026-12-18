
const User = require("../model/userSchema");

const registerUser = async (data) => {
  if (!data.name || !data.email || !data.password || data.age === undefined) {
    const error = new Error("Validation failed");
    error.statusCode = 400;
    throw error;
  }

  const email = data.email.toLowerCase().trim();

  const existing = await User.findOne({ email });

  if (existing) {
    const error = new Error("Email already exists");
    error.statusCode = 409;
    throw error;
  }

  return User.create({
    name: data.name,
    email,
    password: data.password,
    age: data.age,
    role: "USER"
  });
};

const loginUser = async (email, password) => {
  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({
    email: email.toLowerCase().trim()
  });

  if (!user) {
    const error = new Error("User not found with this email");
    error.statusCode = 404;
    throw error;
  }

  if (!(await user.comparePassword(password))) {
    const error = new Error("Incorrect password");
    error.statusCode = 401;
    throw error;
  }

  return user;
};

module.exports = { registerUser, loginUser };
