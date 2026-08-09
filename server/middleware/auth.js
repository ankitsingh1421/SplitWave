const { verifyToken, COOKIE_NAME } = require("../utils/jwt");
const ApiError = require("../utils/ApiError");
const User = require("../models/User");
const catchAsync = require("../utils/catchAsync");

const protect = catchAsync(async (req, res, next) => {
  let token = null;

  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.[COOKIE_NAME]) {
    token = req.cookies[COOKIE_NAME];
  }

  if (!token) {
    throw new ApiError(401, "You must be signed in to do that.");
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    throw new ApiError(401, "Your session has expired. Please sign in again.");
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, "Account no longer exists.");
  }

  req.user = user;
  next();
});

module.exports = { protect };
