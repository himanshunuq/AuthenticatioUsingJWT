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
  // const token = jwt.sign({ id: user._id }, SECRET_KEY, { expiresIn: "1d" });

  const accessToken = jwt.sign({ id: user._id }, SECRET_KEY, {
    expiresIn: "30m",
  });

  const refreshToken = jwt.sign({ id: user._id }, SECRET_KEY, {
    expiresIn: "7d",
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return res.status(201).json({
    message: "User registered successfully",
    user,
    accessToken: accessToken,
  });
}

export async function getUserDetails(req, res) {
  const getToken = req.headers.authorization?.split(" ")[1];

  if (!getToken) {
    res.status(401).json({
      message: "token not found",
    });
  }

  const decodeToken = jwt.verify(getToken, SECRET_KEY);

  const userData = await userSchema.findById(decodeToken.id);

  res.status(200).json({
    message: "found the user details",
    userData: userData,
    //    userData: {
    //   username: userData.username,
    //   useremail: userData.email,
    // },
  });
}

export async function refreshToken(req, res) {
  const getrefreshToken = req.cookies.refreshToken;

  if (!getrefreshToken) {
    res.status(401).json({
      message: "token not found in cookies",
    });
  }

  // verify the exitting token
  const decodeToken = jwt.verify(getrefreshToken, SECRET_KEY);

  // generate New accessToken for fetch the resources
  const GenerateNewAccessToken = jwt.sign(
    {
      id: decodeToken.id,
    },
    SECRET_KEY,
    {
      expiresIn: "30m",
    },
  );

  // Same time we also generate newRefreshToken as well
  const GenerateNewRefreshToken = jwt.sign(
    {
      id: decodeToken.id,
    },
    SECRET_KEY,
    {
      expiresIn: "30m",
    },
  );

  // set the new refreshToken in Cookies
  res.cookie("refreshToken", GenerateNewRefreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.status(200).json({
    message: "New Access Token Generated",
    AccessToken: GenerateNewAccessToken,
  });
}
