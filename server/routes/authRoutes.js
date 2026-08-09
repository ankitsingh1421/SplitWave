const express = require("express");
const rateLimit = require("express-rate-limit");
const auth = require("../controllers/authController");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const {
  registerRules,
  loginRules,
  forgotPasswordRules,
  resetPasswordRules,
} = require("../validators/authValidators");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts. Please try again later." },
});

router.post("/register", authLimiter, registerRules, validate, auth.register);
router.post("/login", authLimiter, loginRules, validate, auth.login);
router.post("/google", authLimiter, auth.googleAuth);
router.get("/me", protect, auth.me);
router.post("/logout", protect, auth.logout);
router.post("/forgot-password", authLimiter, forgotPasswordRules, validate, auth.forgotPassword);
router.post("/reset-password", authLimiter, resetPasswordRules, validate, auth.resetPassword);

module.exports = router;
