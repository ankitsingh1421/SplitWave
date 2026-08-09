const Expense = require("../models/Expense");
const Payment = require("../models/Payment");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { calculateSplit, validatePaidBy } = require("../services/splitEngine");
const { computeGroupSummary } = require("../services/balanceEngine");
const { logActivity } = require("../services/activityService");
const { formatCurrency } = require("../utils/money");

function buildNotifyList(group, exceptUserId) {
  return group.members
    .map((m) => String(m.user._id || m.user))
    .filter((id) => id !== String(exceptUserId));
}

exports.listExpenses = catchAsync(async (req, res) => {
  const { page = 1, limit = 20, category } = req.query;
  const filter = { group: req.group._id, deleted: false };
  if (category) filter.category = category;

  const expenses = await Expense.find(filter)
    .populate("paidBy.user", "name avatar")
    .populate("participants.user", "name avatar")
    .populate("createdBy", "name avatar")
    .sort({ date: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Expense.countDocuments(filter);

  res.json({
    success: true,
    expenses,
    pagination: { page: Number(page), limit: Number(limit), total },
  });
});

exports.createExpense = catchAsync(async (req, res) => {
  const {
    title,
    amount, // decimal, e.g. 1200.50
    category,
    paidBy, // [{ user, amount }] decimal amounts
    splitType,
    participants, // shape depends on splitType (decimal where relevant)
    notes,
    receipt,
    date,
  } = req.body;

  if (!req.group.isMember(req.user._id)) {
    throw new ApiError(403, "You're not a member of this group.");
  }

  const { toMinorUnits } = require("../utils/money");
  const currency = req.group.currency;
  const amountMinor = toMinorUnits(amount, currency);

  const paidByMinor = paidBy.map((p) => ({
    user: p.user,
    amount: toMinorUnits(p.amount, currency),
  }));
  validatePaidBy(amountMinor, paidByMinor);

  // Normalize participant input shape per split type before calculating.
  let participantsInput = participants;
  if (splitType === "exact") {
    participantsInput = participants.map((p) => ({
      user: p.user,
      amountMinor: toMinorUnits(p.amount, currency),
    }));
  }

  const participantShares = calculateSplit(amountMinor, splitType, participantsInput);

  // Every participant + payer must actually be a group member.
  const memberIds = new Set(req.group.members.map((m) => String(m.user)));
  const allInvolved = [...paidByMinor.map((p) => p.user), ...participantShares.map((p) => p.user)];
  if (allInvolved.some((id) => !memberIds.has(String(id)))) {
    throw new ApiError(400, "Only group members can be part of an expense.");
  }

  const expense = await Expense.create({
    group: req.group._id,
    title,
    amount: amountMinor,
    currency,
    category: category || "Other",
    paidBy: paidByMinor,
    participants: participantShares,
    splitType,
    notes: notes || "",
    receipt: receipt || "",
    createdBy: req.user._id,
    date: date ? new Date(date) : new Date(),
  });

  await req.group.updateOne({ updatedAt: new Date() });

  await logActivity({
    group: req.group._id,
    user: req.user._id,
    type: "expense_created",
    title: `${req.user.name} added ${title}`,
    description: `${formatCurrency(amountMinor, currency)} total`,
    amount: amountMinor,
    currency,
    relatedExpense: expense._id,
    notify: buildNotifyList(await req.group.populate("members.user", "_id"), req.user._id),
  });

  const populated = await expense.populate([
    { path: "paidBy.user", select: "name avatar" },
    { path: "participants.user", select: "name avatar" },
  ]);

  res.status(201).json({ success: true, expense: populated });
});

exports.getExpense = catchAsync(async (req, res) => {
  const expense = await Expense.findById(req.params.id)
    .populate("paidBy.user", "name avatar email")
    .populate("participants.user", "name avatar email")
    .populate("createdBy", "name avatar")
    .populate("group", "members currency name");

  if (!expense || expense.deleted) {
    throw new ApiError(404, "Expense not found.");
  }
  if (!expense.group.isMember(req.user._id)) {
    throw new ApiError(403, "You don't have access to this expense.");
  }

  res.json({ success: true, expense });
});

exports.updateExpense = catchAsync(async (req, res) => {
  const expense = await Expense.findById(req.params.id).populate("group");
  if (!expense || expense.deleted) throw new ApiError(404, "Expense not found.");
  if (!expense.group.isMember(req.user._id)) {
    throw new ApiError(403, "You don't have access to this expense.");
  }

  const { toMinorUnits } = require("../utils/money");
  const currency = expense.group.currency;
  const { title, amount, category, paidBy, splitType, participants, notes, receipt, date } =
    req.body;

  const amountMinor = toMinorUnits(amount, currency);
  const paidByMinor = paidBy.map((p) => ({ user: p.user, amount: toMinorUnits(p.amount, currency) }));
  validatePaidBy(amountMinor, paidByMinor);

  let participantsInput = participants;
  if (splitType === "exact") {
    participantsInput = participants.map((p) => ({
      user: p.user,
      amountMinor: toMinorUnits(p.amount, currency),
    }));
  }
  const participantShares = calculateSplit(amountMinor, splitType, participantsInput);

  expense.title = title;
  expense.amount = amountMinor;
  expense.category = category || "Other";
  expense.paidBy = paidByMinor;
  expense.participants = participantShares;
  expense.splitType = splitType;
  expense.notes = notes || "";
  expense.receipt = receipt || "";
  if (date) expense.date = new Date(date);
  await expense.save();

  await logActivity({
    group: expense.group._id,
    user: req.user._id,
    type: "expense_edited",
    title: `${req.user.name} edited ${expense.title}`,
    amount: amountMinor,
    currency,
    relatedExpense: expense._id,
  });

  const populated = await expense.populate([
    { path: "paidBy.user", select: "name avatar" },
    { path: "participants.user", select: "name avatar" },
  ]);

  res.json({ success: true, expense: populated });
});

exports.deleteExpense = catchAsync(async (req, res) => {
  const expense = await Expense.findById(req.params.id).populate("group");
  if (!expense || expense.deleted) throw new ApiError(404, "Expense not found.");
  if (!expense.group.isMember(req.user._id)) {
    throw new ApiError(403, "You don't have access to this expense.");
  }

  expense.deleted = true;
  await expense.save();

  await logActivity({
    group: expense.group._id,
    user: req.user._id,
    type: "expense_deleted",
    title: `${req.user.name} deleted ${expense.title}`,
    amount: expense.amount,
    currency: expense.currency,
  });

  res.json({ success: true, message: "Expense deleted and balances recalculated." });
});

// --- Balances -------------------------------------------------------------

exports.getBalances = catchAsync(async (req, res) => {
  const group = await req.group.populate("members.user", "name email avatar");
  const expenses = await Expense.find({ group: group._id, deleted: false });
  const payments = await Payment.find({ group: group._id, status: "completed" });
  const memberIds = group.members.map((m) => String(m.user._id));

  const { balances, settlements, totalSpending } = computeGroupSummary({
    memberIds,
    expenses,
    payments,
  });

  const memberById = new Map(group.members.map((m) => [String(m.user._id), m.user]));

  res.json({
    success: true,
    currency: group.currency,
    totalSpending,
    balances: Array.from(balances.entries()).map(([userId, b]) => ({
      user: memberById.get(userId)
        ? {
            id: memberById.get(userId)._id,
            name: memberById.get(userId).name,
            avatar: memberById.get(userId).avatar,
          }
        : { id: userId },
      paid: b.paid,
      share: b.share,
      net: b.net,
    })),
    settlements: settlements.map((s) => ({
      from: memberById.get(s.from)
        ? { id: memberById.get(s.from)._id, name: memberById.get(s.from).name, avatar: memberById.get(s.from).avatar }
        : { id: s.from },
      to: memberById.get(s.to)
        ? { id: memberById.get(s.to)._id, name: memberById.get(s.to).name, avatar: memberById.get(s.to).avatar }
        : { id: s.to },
      amount: s.amount,
    })),
  });
});

// --- Global (cross-group) balances / activity -----------------------------

exports.getMyBalances = catchAsync(async (req, res) => {
  const Group = require("../models/Group");
  const groups = await Group.find({ "members.user": req.user._id }).populate(
    "members.user",
    "name email avatar"
  );

  const results = [];
  for (const group of groups) {
    const expenses = await Expense.find({ group: group._id, deleted: false });
    const payments = await Payment.find({ group: group._id, status: "completed" });
    const memberIds = group.members.map((m) => String(m.user._id));
    const { settlements } = computeGroupSummary({ memberIds, expenses, payments });

    const relevant = settlements.filter(
      (s) => s.from === String(req.user._id) || s.to === String(req.user._id)
    );
    const memberById = new Map(group.members.map((m) => [String(m.user._id), m.user]));

    for (const s of relevant) {
      results.push({
        group: { id: group._id, name: group.name, currency: group.currency },
        from: memberById.get(s.from),
        to: memberById.get(s.to),
        amount: s.amount,
        direction: s.from === String(req.user._id) ? "owe" : "owed",
      });
    }
  }

  const youOwe = results.filter((r) => r.direction === "owe").reduce((s, r) => s + r.amount, 0);
  const youAreOwed = results.filter((r) => r.direction === "owed").reduce((s, r) => s + r.amount, 0);

  res.json({ success: true, youOwe, youAreOwed, net: youAreOwed - youOwe, settlements: results });
});
