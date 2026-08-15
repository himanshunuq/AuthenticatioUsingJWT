import crypto, { setEngine } from "crypto";
import userSchema from "../module/user.model.js";
import jwt from "jsonwebtoken";
import sessionModel from "../module/session.model.js";
import { sendEmail } from "../services/email.service.js";
import { generateOtp, getOtpHtml } from "../utils/utils.generateOtp.js";
import otpModel from "../module/otp.model.js";
import audioModel from "../module/audio.model.js";
import { uploadbuffer } from "../services/storage.service.js";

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

  const otp = generateOtp();
  const htmlLayout = getOtpHtml(otp);

  const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

  await otpModel.create({
    email,
    user: user._id,
    otpHash,
  });

  try {
    await sendEmail(
      email,
      "OTP verification",
      `Your OTP code is ${otp}`,
      htmlLayout,
    );
  } catch (error) {
    console.error("OTP email send failed:", error.message);
  }

  // // First Step we create refresh token when user sigup

  // const refreshToken = jwt.sign({ id: user._id }, SECRET_KEY, {
  //   expiresIn: "7d",
  // });

  // // Second step we save refresh token into hash formate in seesion model as well with timestap

  // const refreshTokenHash = crypto
  //   .createHash("sha256")
  //   .update(refreshToken)
  //   .digest("hex");

  // // create a session for the user

  // const session = await sessionModel.create({
  //   user: user._id,
  //   refreshTokenHash,
  //   ip: req.ip,
  //   userAgent: req.headers["user-agent"],
  // });

  // const accessToken = jwt.sign(
  //   { id: user._id, sessionId: session._id },
  //   SECRET_KEY,
  //   {
  //     expiresIn: "30m",
  //   },
  // );

  // res.cookie("refreshToken", refreshToken, {
  //   httpOnly: true,
  //   secure: true,
  //   sameSite: "strict",
  //   maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  // });

  return res.status(201).json({
    message: "User registered successfully",
    user: {
      username: user.username,
      email: user.email,
      verifyEmail: user.verifyed,
    },

    //accessToken: accessToken,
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

// Rotate Token
export async function refreshToken(req, res) {
  const getrefreshToken = req.cookies.refreshToken;

  if (!getrefreshToken) {
    res.status(401).json({
      message: "token not found in cookies",
    });
  }

  // verify the exitting token
  const decodeToken = jwt.verify(getrefreshToken, SECRET_KEY);

  const refreshTokenHas = crypto
    .createHash("sha256")
    .update(getrefreshToken)
    .digest("hex");

  const session = await sessionModel.findOne({
    refreshTokenHash: refreshTokenHas,
    revoked: false,
  });

  if (!session) {
    return res.status(401).json({
      message: "invalid refresh token",
    });
  }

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

  // update new of fresh token in sessionModel also after generate new refresh Token

  const newRefreshTokenHash = crypto
    .createHash("sha256")
    .update(GenerateNewRefreshToken)
    .digest("hex");

  session.refreshTokenHash = newRefreshTokenHash;
  await session.save();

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

export async function logout(req, res) {
  const getrefreshToken = req.cookies.refreshToken;

  if (!getrefreshToken) {
    return res.status(400).json({
      message: "refresh token not found",
    });
  }

  const resfreshTokenHas = crypto
    .createHash("sha256")
    .update(getrefreshToken)
    .digest("hex");

  const session = await sessionModel.findOne({
    refreshTokenHash: resfreshTokenHas,
    revoked: false,
  });

  if (!session) {
    return res.status(400).json({
      message: "Invalid refresh Token",
    });
  }

  session.revoked = true;
  await session.save();

  res.clearCookie("refreshToken");

  res.status(200).json({
    message: "Logged out successfully",
  });
}

export async function logoutAllDevices(req, res) {
  const getrefreshToken = req.cookies.refreshToken;

  if (!getrefreshToken) {
    return res.status(400).json({
      message: "refresh token not found",
    });
  }

  const decoded = jwt.verify(getrefreshToken, SECRET_KEY);
  console.log("le all decoded ", decoded);
  console.log(" le id dekha ", decoded.id);

  const findAllSession = await sessionModel.updateMany(
    {
      user: decoded.id,
      revoked: false,
    },
    {
      revoked: true,
    },
  );

  res.clearCookie("refreshToken");
  res.status(200).json({
    message: "logout from all devices",
  });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await userSchema.findOne({ email });

  if (!user) {
    return res.status(401).json({
      message: "invalid email and password",
    });
  }

  if (!user.verifyed) {
    return res.status(401).json({
      message: "email not verified",
    });
  }

  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  const isPasswordValid = hashedPassword === user.password;
  if (!isPasswordValid) {
    return res.status(401).json({
      message: "invalid email and password",
    });
  }

  const resfreshToken = jwt.sign(
    {
      id: user._id,
    },
    SECRET_KEY,
    {
      expiresIn: "7d",
    },
  );

  const resfreshTokenHash = crypto
    .createHash("sha256")
    .update(resfreshToken)
    .digest("hex");

  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash: resfreshTokenHash,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });

  const accessToken = jwt.sign(
    {
      id: user._id,
      session: session._id,
    },
    SECRET_KEY,
    {
      expiresIn: "30m",
    },
  );

  res.cookie("refreshToken", resfreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    message: "logged in successfully",
    userDeatils: {
      username: user.username,
      useremail: user.email,
      accessToken,
      resfreshToken,
    },
  });
}

export async function verifyEmail(req, res) {
  const { otp, email } = req.body;
  const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

  const otpDoc = await otpModel.findOne({
    email,
    otpHash,
  });

  if (!otpDoc) {
    return res.status(400).json({
      message: "invalid otp",
    });
  }
  const user = await userSchema.findByIdAndUpdate(otpDoc.user, {
    verifyed: true,
  });

  await otpModel.deleteMany({
    user: otpDoc.user,
  });

  return res.status(200).json({
    message: "email verified Successfully",
    user,
  });
}

export async function upload(req, res) {
  try {
    const buffer = req.files.sampleFile.data;
    const getSongfilename = req.files.sampleFile.name;

    const getAndUpload = await uploadbuffer(buffer);
    console.log(getAndUpload);

    const saveInMode = await audioModel.create({
      audio: getAndUpload.url,
      audioFileName: getSongfilename,
    });
    return res.status(200).json({ message: "Files received", saveInMode });
  } catch (err) {
    console.error("Upload handler error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

export async function getAudioSong(req, res) {
  try {
    const getAudioFromServer = await audioModel.find();

    return res.status(200).json({
      aduioCollection: "success",
      getAudioFromServer,
    });
  } catch (error) {}
}
