const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { signToken, setAuthCookie, clearAuthCookie } = require("../utils/jwt");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

exports.register = catchAsync(async (req, res) => {
  const { name, email, password, avatar } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "An account with that email already exists.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    avatar: avatar || "",
  });

  const token = signToken(user._id);
  setAuthCookie(res, token);
  res.status(201).json({ success: true, token, user: user.toSafeJSON() });
});

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!user || !user.passwordHash) {
    throw new ApiError(401, "Incorrect email or password.");
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw new ApiError(401, "Incorrect email or password.");
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);
  res.json({ success: true, token, user: user.toSafeJSON() });
});

exports.googleAuth = catchAsync(async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    throw new ApiError(400, "Missing Google credential.");
  }
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new ApiError(500, "Google sign-in isn't configured on this server yet.");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();

  let user = await User.findOne({
    $or: [{ googleId: payload.sub }, { email: payload.email.toLowerCase() }],
  });

  if (!user) {
    user = await User.create({
      name: payload.name,
      email: payload.email.toLowerCase(),
      googleId: payload.sub,
      avatar: payload.picture || "",
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    if (!user.avatar) user.avatar = payload.picture || "";
    await user.save();
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);
  res.json({ success: true, token, user: user.toSafeJSON() });
});

exports.me = catchAsync(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeJSON() });
});

exports.logout = catchAsync(async (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: "Logged out." });
});

exports.forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  // Always respond with success to avoid leaking which emails are registered.
  if (!user) {
    return res.json({
      success: true,
      message: "If that email exists, a reset link has been sent.",
    });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  // In production this would be emailed via Nodemailer (see services/emailService.js).
  // For local/dev use we return the token directly so the flow is testable end-to-end.
  const debugToken = process.env.NODE_ENV !== "production" ? resetToken : undefined;

  res.json({
    success: true,
    message: "If that email exists, a reset link has been sent.",
    debugToken,
  });
});

exports.resetPassword = catchAsync(async (req, res) => {
  const { token, password } = req.body;
  const hashed = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) {
    throw new ApiError(400, "That reset link is invalid or has expired.");
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.json({ success: true, message: "Password updated. You can now sign in." });
});
