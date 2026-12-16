
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });

    if (existing) {
      console.log("Admin already exists");
    } else {
      await User.create({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        age: Number(process.env.ADMIN_AGE),
        role: "ADMIN"
      });
      console.log("Admin created successfully");
    }
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
