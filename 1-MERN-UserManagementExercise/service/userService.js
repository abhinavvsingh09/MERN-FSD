const User = require("../model/userSchema");
const bcrypt = require("bcryptjs");

// ADD USER
const addUser = async (userData) => {

    const existingUser = await User.findOne({
        email: userData.email
    });

    if (existingUser) {
        const error = new Error("Email already exists");
        error.statusCode = 409;
        throw error;
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(
        userData.password,
        10
    );

    userData.password = hashedPassword;

    const user = await User.create(userData);

    return user;
};


// GET ALL USERS
const getAllUsers = async () => {

    const users = await User.find().select("-password");

    return users;
};


// GET A USER
const getAUser = async (userId) => {

    const user = await User.findById(userId).select("-password");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};


// UPDATE USER
const updateUser = async (userId, updateData) => {

    if (updateData.password) {
        updateData.password = await bcrypt.hash(
            updateData.password,
            10
        );
    }

    const user = await User.findByIdAndUpdate(
        userId,
        updateData,
        {
            new: true,
            runValidators: true
        }
    ).select("-password");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};


// DELETE USER
const deleteUser = async (userId) => {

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