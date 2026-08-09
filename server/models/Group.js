const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["admin", "member"], default: "member" },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: "", maxlength: 500 },
    image: { type: String, default: "" },
    currency: { type: String, default: "INR" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: { type: [memberSchema], default: [] },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

groupSchema.index({ "members.user": 1 });
groupSchema.index({ createdBy: 1 });

groupSchema.methods.isMember = function isMember(userId) {
  return this.members.some((m) => String(m.user) === String(userId));
};

groupSchema.methods.isAdmin = function isAdmin(userId) {
  return this.members.some(
    (m) => String(m.user) === String(userId) && m.role === "admin"
  );
};

module.exports = mongoose.model("Group", groupSchema);
