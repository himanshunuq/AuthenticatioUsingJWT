import { Router } from "express";
import { register } from "../controller/auth.controller.js";

const authRouter = Router();

// here only we declared the API we dont write the logic here

/*
post : /api/auth/resgister
*/
authRouter.post("/register", register);

export default authRouter;
