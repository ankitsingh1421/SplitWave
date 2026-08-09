const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, select: false },
    googleId: { type: String, index: true, sparse: true },
    avatar: { type: String, default: "" },
    phone: { type: String, default: "" },
    currency: { type: String, default: "INR" },
    timezone: { type: String, default: "Asia/Kolkata" },
    theme: { type: String, enum: ["dark", "light", "system"], default: "dark" },
    notificationPrefs: {
      expenseAdded: { type: Boolean, default: true },
      paymentRecorded: { type: Boolean, default: true },
      groupInvitation: { type: Boolean, default: true },
      reminder: { type: Boolean, default: true },
    },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    avatar: this.avatar,
    phone: this.phone,
    currency: this.currency,
    timezone: this.timezone,
    theme: this.theme,
    notificationPrefs: this.notificationPrefs,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);
