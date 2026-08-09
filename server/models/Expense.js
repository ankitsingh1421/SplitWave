const mongoose = require("mongoose");

const payerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const participantSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    share: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: "INR" },
    category: {
      type: String,
      enum: [
        "Food", "Travel", "Rent", "Groceries", "Shopping",
        "Entertainment", "Utilities", "Transport", "Hotel", "Fuel", "Other",
      ],
      default: "Other",
    },
    paidBy: { type: [payerSchema], required: true },
    participants: { type: [participantSchema], required: true },
    splitType: {
      type: String,
      enum: ["equal", "exact", "percentage", "shares"],
      default: "equal",
    },
    notes: { type: String, default: "", maxlength: 1000 },
    receipt: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

expenseSchema.index({ group: 1, date: -1 });
expenseSchema.index({ group: 1, createdAt: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
