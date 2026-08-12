import { Timestamp } from "mongodb";
import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      require: [true, "email is require"],
    },
    user: {
      type: String,
      ref: "users",
      require: [true, "user is require"],
    },
    otpHash: {
      type: String,
      require: [true, "Otp hash is require"],
    },
  },
  {
    timestamps: true,
  },
);

const otpModel = mongoose.model("otps", otpSchema);

export default otpModel;
