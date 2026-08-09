const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Payment = require("../models/Payment");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { logActivity } = require("../services/activityService");
const { computeGroupSummary } = require("../services/balanceEngine");

exports.listGroups = catchAsync(async (req, res) => {
  const groups = await Group.find({ "members.user": req.user._id, archived: false })
    .populate("members.user", "name email avatar")
    .sort({ updatedAt: -1 });

  // Attach a lightweight balance summary + last activity to each group card.
  const groupIds = groups.map((g) => g._id);
  const [expenses, payments] = await Promise.all([
    Expense.find({ group: { $in: groupIds }, deleted: false }),
    Payment.find({ group: { $in: groupIds }, status: "completed" }),
  ]);

  const result = groups.map((group) => {
    const groupExpenses = expenses.filter((e) => String(e.group) === String(group._id));
    const groupPayments = payments.filter((p) => String(p.group) === String(group._id));
    const memberIds = group.members.map((m) => String(m.user._id));
    const { balances, totalSpending } = computeGroupSummary({
      memberIds,
      expenses: groupExpenses,
      payments: groupPayments,
    });
    const myBalance = balances.get(String(req.user._id))?.net || 0;

    return {
      id: group._id,
      name: group.name,
      description: group.description,
      image: group.image,
      currency: group.currency,
      memberCount: group.members.length,
      members: group.members.map((m) => ({
        id: m.user._id,
        name: m.user.name,
        avatar: m.user.avatar,
        role: m.role,
      })),
      totalSpending,
      myBalance,
      updatedAt: group.updatedAt,
    };
  });

  res.json({ success: true, groups: result });
});

exports.createGroup = catchAsync(async (req, res) => {
  const { name, description, image, currency } = req.body;

  const group = await Group.create({
    name,
    description,
    image,
    currency: currency || "INR",
    createdBy: req.user._id,
    members: [{ user: req.user._id, role: "admin" }],
  });

  await logActivity({
    group: group._id,
    user: req.user._id,
    type: "group_created",
    title: `${req.user.name} created ${group.name}`,
    amount: 0,
  });

  res.status(201).json({ success: true, group });
});

exports.getGroup = catchAsync(async (req, res) => {
  const group = await req.group.populate("members.user", "name email avatar");
  res.json({ success: true, group });
});

exports.updateGroup = catchAsync(async (req, res) => {
  if (!req.group.isAdmin(req.user._id)) {
    throw new ApiError(403, "Only a group admin can edit this group.");
  }
  const { name, description, image, currency } = req.body;
  if (name !== undefined) req.group.name = name;
  if (description !== undefined) req.group.description = description;
  if (image !== undefined) req.group.image = image;
  if (currency !== undefined) req.group.currency = currency;
  await req.group.save();

  await logActivity({
    group: req.group._id,
    user: req.user._id,
    type: "group_updated",
    title: `${req.user.name} updated the group`,
  });

  res.json({ success: true, group: req.group });
});

exports.deleteGroup = catchAsync(async (req, res) => {
  if (!req.group.isAdmin(req.user._id)) {
    throw new ApiError(403, "Only a group admin can delete this group.");
  }
  const { confirmName } = req.body;
  if (confirmName !== req.group.name) {
    throw new ApiError(400, "Group name confirmation does not match.");
  }

  await Promise.all([
    Group.findByIdAndDelete(req.group._id),
    Expense.deleteMany({ group: req.group._id }),
    Payment.deleteMany({ group: req.group._id }),
  ]);

  res.json({ success: true, message: "Group deleted." });
});

exports.listMembers = catchAsync(async (req, res) => {
  const group = await req.group.populate("members.user", "name email avatar");
  const expenses = await Expense.find({ group: group._id, deleted: false });
  const payments = await Payment.find({ group: group._id, status: "completed" });
  const memberIds = group.members.map((m) => String(m.user._id));
  const { balances } = computeGroupSummary({ memberIds, expenses, payments });

  const members = group.members.map((m) => {
    const b = balances.get(String(m.user._id)) || { paid: 0, share: 0, net: 0 };
    return {
      id: m.user._id,
      name: m.user.name,
      email: m.user.email,
      avatar: m.user.avatar,
      role: m.role,
      joinedAt: m.joinedAt,
      totalPaid: b.paid,
      totalShare: b.share,
      balance: b.net,
    };
  });

  res.json({ success: true, members, currency: group.currency });
});

exports.removeMember = catchAsync(async (req, res) => {
  if (!req.group.isAdmin(req.user._id)) {
    throw new ApiError(403, "Only a group admin can remove members.");
  }
  const { userId } = req.params;

  const expenses = await Expense.find({ group: req.group._id, deleted: false });
  const payments = await Payment.find({ group: req.group._id, status: "completed" });
  const memberIds = req.group.members.map((m) => String(m.user));
  const { balances } = computeGroupSummary({ memberIds, expenses, payments });
  const balance = balances.get(String(userId))?.net || 0;

  if (balance !== 0) {
    throw new ApiError(
      400,
      "This member has an outstanding balance. Settle up before removing them."
    );
  }

  req.group.members = req.group.members.filter((m) => String(m.user) !== String(userId));
  await req.group.save();

  await logActivity({
    group: req.group._id,
    user: req.user._id,
    type: "member_removed",
    title: `${req.user.name} removed a member from the group`,
  });

  res.json({ success: true, message: "Member removed." });
});

exports.searchUsers = catchAsync(async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) {
    return res.json({ success: true, users: [] });
  }
  const users = await User.find({
    $and: [
      { _id: { $ne: req.user._id } },
      {
        $or: [
          { name: { $regex: q, $options: "i" } },
          { email: { $regex: q, $options: "i" } },
        ],
      },
    ],
  })
    .select("name email avatar")
    .limit(10);

  res.json({ success: true, users });
});
