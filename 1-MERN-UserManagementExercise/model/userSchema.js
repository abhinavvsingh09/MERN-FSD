const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^[a-zA-Z0-9._%+-]+@gmail\.com$/,
                "Please enter a valid Gmail address"
            ]
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 8 characters"],
            match: [
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/,
                "Password must contain uppercase, lowercase and special character"
            ]
        },

        age: {
            type: Number,
            required: [true, "Age is required"],
            min: [19, "Age must be greater than 18"],
            validate: {
                validator: Number.isInteger,
                message: "Age must be a whole number"
            }
        },

        role: {
            type: String,
            enum: {
                values: ["user", "admin"],
                message: "Role must be either user or admin"
            },
            default: "user"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);