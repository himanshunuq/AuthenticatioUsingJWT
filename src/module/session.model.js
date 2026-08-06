import mongoose, { model } from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: [true, "User is required"],
    },
    refreshTokenHash: {
      type: String,
      required: [true, "Refresh token hash is required"],
    },
    ip: {
      type: String,
      required: [true, "IP address is required"],
    },
    userAgent: {
      type: String,
      required: [true, "User agent is required"],
    },
    revoked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const sessionModel = mongoose.model("sessions", sessionSchema);

export default sessionModel;

/** 
* Paste one or more documents here
{
  "user": {
    "$oid": "6a74d0113d125395598a6891"
  },
  "refreshTokenHash": "f3b0c9955dd492ebbf32ecfd539aa7bdd4699e12ff24cfbdd6d88889da751f48",
  "ip": "::1",
  "userAgent": "PostmanRuntime/7.54.0",
  "revoked": false,
  "createdAt": {
    "$date": "2026-08-06T18:18:57.388Z"
  },
  "updatedAt": {
    "$date": "2026-08-06T18:18:57.388Z"
  },
  "__v": 0
}
  
*/
