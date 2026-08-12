import { Router } from "express";
import {
  register,
  getUserDetails,
  refreshToken,
  logout,
  logoutAllDevices,
  login,
  verifyEmail,
  upload,
  getAudioSong,
} from "../controller/auth.controller.js";

const authRouter = Router();

// here only we declared the API we dont write the logic here

/*
post : /api/auth/resgister
*/
authRouter.post("/register", register);

authRouter.get("/getUserDetails", getUserDetails);

authRouter.get("/refreshToken", refreshToken);

authRouter.get("/logout", logout);

authRouter.get("/logoutAllDevices", logoutAllDevices);

authRouter.post("/login", login);

authRouter.get("/verifyEmail", verifyEmail);

authRouter.post("/upload", upload);

authRouter.get("/getAudioSong", getAudioSong);

export default authRouter;
