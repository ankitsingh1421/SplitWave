const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true, index: true },
    payer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
    paymentMethod: { type: String, default: "mock" },
    reference: { type: String, default: "" },
    note: { type: String, default: "", maxlength: 300 },
  },
  { timestamps: true }
);

paymentSchema.index({ group: 1, createdAt: -1 });

module.exports = mongoose.model("Payment", paymentSchema);
