const Expense = require("../models/Expense");
const catchAsync = require("../utils/catchAsync");

exports.getGroupAnalytics = catchAsync(async (req, res) => {
  const { range = "all", from, to } = req.query;

  const filter = { group: req.group._id, deleted: false };
  if (range === "month") {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    filter.date = { $gte: start };
  } else if (range === "last-month") {
    const start = new Date();
    start.setMonth(start.getMonth() - 1, 1);
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setDate(1);
    end.setHours(0, 0, 0, 0);
    filter.date = { $gte: start, $lt: end };
  } else if (range === "custom" && from && to) {
    filter.date = { $gte: new Date(from), $lte: new Date(to) };
  }

  const expenses = await Expense.find(filter).populate("paidBy.user", "name avatar");

  const totalSpending = expenses.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = {};
  const byMember = {};
  const byMonth = {};

  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;

    const monthKey = new Date(e.date).toISOString().slice(0, 7); // YYYY-MM
    byMonth[monthKey] = (byMonth[monthKey] || 0) + e.amount;

    for (const p of e.paidBy) {
      const key = String(p.user._id);
      if (!byMember[key]) {
        byMember[key] = { name: p.user.name, avatar: p.user.avatar, amount: 0 };
      }
      byMember[key].amount += p.amount;
    }
  }

  res.json({
    success: true,
    totalSpending,
    currency: req.group.currency,
    categoryBreakdown: Object.entries(byCategory).map(([category, amount]) => ({
      category,
      amount,
    })),
    memberContribution: Object.values(byMember),
    monthlySpending: Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount })),
  });
});
