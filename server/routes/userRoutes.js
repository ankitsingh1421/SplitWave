const express = require("express");
const { body } = require("express-validator");
const bcrypt = require("bcryptjs");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const catchAsync = require("../utils/catchAsync");
const ApiError = require("../utils/ApiError");

const router = express.Router();
router.use(protect);

router.put(
  "/me",
  [body("name").optional().trim().notEmpty(), body("email").optional().isEmail()],
  validate,
  catchAsync(async (req, res) => {
    const { name, phone, avatar, currency, timezone, theme, notificationPrefs } = req.body;
    const user = req.user;
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;
    if (currency !== undefined) user.currency = currency;
    if (timezone !== undefined) user.timezone = timezone;
    if (theme !== undefined) user.theme = theme;
    if (notificationPrefs !== undefined) {
      user.notificationPrefs = { ...user.notificationPrefs, ...notificationPrefs };
    }
    await user.save();
    res.json({ success: true, user: user.toSafeJSON() });
  })
);

router.put(
  "/me/password",
  [
    body("currentPassword").notEmpty(),
    body("newPassword").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  ],
  validate,
  catchAsync(async (req, res) => {
    const User = require("../models/User");
    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!user.passwordHash) {
      throw new ApiError(400, "This account signed up with Google and has no password set.");
    }
    const match = await bcrypt.compare(req.body.currentPassword, user.passwordHash);
    if (!match) throw new ApiError(401, "Current password is incorrect.");
    user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
    await user.save();
    res.json({ success: true, message: "Password changed." });
  })
);

module.exports = router;
