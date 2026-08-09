const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: [
        "expense_created", "expense_edited", "expense_deleted",
        "payment_recorded", "group_created", "group_updated", "group_deleted",
        "member_joined", "member_invited", "member_removed",
      ],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    amount: { type: Number, default: 0 },
    currency: { type: String, default: "INR" },
    relatedExpense: { type: mongoose.Schema.Types.ObjectId, ref: "Expense" },
    relatedPayment: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

activitySchema.index({ group: 1, createdAt: -1 });
activitySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Activity", activitySchema);
