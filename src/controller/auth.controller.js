import crypto from "crypto";
import userSchema from "../module/user.model.js";
import jwt from "jsonwebtoken";

const SECRET_KEY =
  "0be6c4cf331d864e73127d3e5510f7fabc713a714da46ca3b682a2d8935cdf0a";

export async function register(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ message: "Username, email, and password are required" });
  }

  const isAlreadyRegister = await userSchema.findOne({
    $or: [{ username }, { email }],
  });

  if (isAlreadyRegister) {
    return res.status(409).json({
      message: "username or email already exists",
    });
  }

  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  const user = await userSchema.create({
    username,
    email,
    password: hashedPassword,
  });

  // Generate JWT immediately for the new user
  const token = jwt.sign({ id: user._id }, SECRET_KEY, { expiresIn: "1d" });

  return res.status(201).json({
    message: "User registered successfully",
    user,
    token: token,
  });
}
