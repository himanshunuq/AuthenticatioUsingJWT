import { Router } from "express";
import {
  register,
  getUserDetails,
  refreshToken,
} from "../controller/auth.controller.js";

const authRouter = Router();

// here only we declared the API we dont write the logic here

/*
post : /api/auth/resgister
*/
authRouter.post("/register", register);

authRouter.get("/getUserDetails", getUserDetails);

authRouter.get("/refreshToken", refreshToken);

export default authRouter;
