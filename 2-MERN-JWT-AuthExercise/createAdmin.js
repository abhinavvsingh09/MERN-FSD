
const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/userSchema");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    const existingAdmin = await User.findOne({
      role: "ADMIN",
    });
    
    console.log("Existing admin:", existingAdmin?.email);

    if (existingAdmin) {
      console.log("Admin already exists");
      return;
    }

    const admin = await User.create({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      role: "ADMIN",
    });

    console.log("Admin created successfully:", admin.email);
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.connection.close();
  }
};

createAdmin();

