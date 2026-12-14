
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    loanType: {
      type: String,
      enum: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 10000,
      max: 10000000
    },

    tenureMonths: {
      type: Number,
      required: true,
      min: 6,
      max: 360,
      validate: {
        validator: Number.isInteger,
        message: "Tenure must be a whole number"
      }
    },

    purpose: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 200
    },

    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"],
      default: "PENDING"
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    remarks: {
      type: String,
      trim: true,
      maxlength: 300,
      required: function () {
        return this.status === "REJECTED";
      }
    },

    reviewedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
