const Friend = require("../models/Friend");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Payment = require("../models/Payment");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { computeGroupSummary } = require("../services/balanceEngine");

exports.listFriends = catchAsync(async (req, res) => {
  const friendships = await Friend.find({
    status: "accepted",
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  })
    .populate("requester", "name email avatar")
    .populate("recipient", "name email avatar");

  const friends = friendships.map((f) => {
    const isRequester = String(f.requester._id) === String(req.user._id);
    return isRequester ? f.recipient : f.requester;
  });

  res.json({ success: true, friends });
});

exports.listPendingRequests = catchAsync(async (req, res) => {
  const incoming = await Friend.find({ recipient: req.user._id, status: "pending" }).populate(
    "requester",
    "name email avatar"
  );
  const outgoing = await Friend.find({ requester: req.user._id, status: "pending" }).populate(
    "recipient",
    "name email avatar"
  );
  res.json({ success: true, incoming, outgoing });
});

exports.sendFriendRequest = catchAsync(async (req, res) => {
  const { userId } = req.body;
  if (String(userId) === String(req.user._id)) {
    throw new ApiError(400, "You can't add yourself as a friend.");
  }
  const target = await User.findById(userId);
  if (!target) throw new ApiError(404, "User not found.");

  const existing = await Friend.findOne({
    $or: [
      { requester: req.user._id, recipient: userId },
      { requester: userId, recipient: req.user._id },
    ],
  });
  if (existing) {
    throw new ApiError(409, "A friend request already exists with this user.");
  }

  const friendship = await Friend.create({ requester: req.user._id, recipient: userId });
  res.status(201).json({ success: true, friendship });
});

exports.respondToRequest = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { accept } = req.body;

  const friendship = await Friend.findOne({ _id: id, recipient: req.user._id });
  if (!friendship) throw new ApiError(404, "Friend request not found.");

  friendship.status = accept ? "accepted" : "declined";
  await friendship.save();
  res.json({ success: true, friendship });
});

exports.removeFriend = catchAsync(async (req, res) => {
  const { id } = req.params;
  await Friend.findOneAndDelete({
    _id: id,
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  });
  res.json({ success: true, message: "Friend removed." });
});

exports.getFriendProfile = catchAsync(async (req, res) => {
  const { id } = req.params;
  const friend = await User.findById(id).select("name email avatar");
  if (!friend) throw new ApiError(404, "User not found.");

  const sharedGroups = await Group.find({
    "members.user": { $all: [req.user._id, id] },
  });

  let totalOwed = 0; // friend owes you
  let totalOwing = 0; // you owe friend

  for (const group of sharedGroups) {
    const expenses = await Expense.find({ group: group._id, deleted: false });
    const payments = await Payment.find({ group: group._id, status: "completed" });
    const memberIds = group.members.map((m) => String(m.user));
    const { settlements } = computeGroupSummary({ memberIds, expenses, payments });

    for (const s of settlements) {
      if (s.from === String(req.user._id) && s.to === String(id)) totalOwing += s.amount;
      if (s.from === String(id) && s.to === String(req.user._id)) totalOwed += s.amount;
    }
  }

  res.json({
    success: true,
    friend,
    sharedGroups: sharedGroups.map((g) => ({ id: g._id, name: g.name, image: g.image })),
    totalOwed,
    totalOwing,
    net: totalOwed - totalOwing,
  });
});
