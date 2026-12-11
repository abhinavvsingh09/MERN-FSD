const userService = require("../service/userService");

// ADD USER
exports.addUser = async (req, res, next) => {
    try {

        const user = await userService.addUser(req.body);

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user
        });

    } catch (error) {
        next(error);
    }
};


// GET ALL USERS
exports.getAllUsers = async (req, res, next) => {
    try {

        const users = await userService.getAllUsers();

        res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            data: users
        });

    } catch (error) {
        next(error);
    }
};


// GET A USER
exports.getAUser = async (req, res, next) => {
    try {

        const user = await userService.getAUser(
            req.params.id
        );

        res.status(200).json({
            success: true,
            message: "User fetched successfully",
            data: user
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE USER
exports.updateUser = async (req, res, next) => {
    try {

        const user = await userService.updateUser(
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: user
        });

    } catch (error) {
        next(error);
    }
};


// DELETE USER
exports.deleteUser = async (req, res, next) => {
    try {

        await userService.deleteUser(req.params.id);

        res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};