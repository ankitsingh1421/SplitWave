const Activity = require("../models/Activity");
const Group = require("../models/Group");
const catchAsync = require("../utils/catchAsync");

exports.listGroupActivity = catchAsync(async (req, res) => {
  const { page = 1, limit = 30 } = req.query;
  const activities = await Activity.find({ group: req.group._id })
    .populate("user", "name avatar")
    .populate("relatedExpense", "title amount category")
    .populate("relatedPayment", "amount")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, activities });
});

exports.listMyActivity = catchAsync(async (req, res) => {
  const { page = 1, limit = 30, type } = req.query;
  const myGroups = await Group.find({ "members.user": req.user._id }).select("_id");
  const groupIds = myGroups.map((g) => g._id);

  const filter = { group: { $in: groupIds } };
  if (type && type !== "all") {
    const typeMap = {
      expenses: ["expense_created", "expense_edited", "expense_deleted"],
      payments: ["payment_recorded"],
      groups: ["group_created", "group_updated", "group_deleted"],
      invitations: ["member_invited", "member_joined", "member_removed"],
    };
    filter.type = { $in: typeMap[type] || [type] };
  }

  const activities = await Activity.find(filter)
    .populate("user", "name avatar")
    .populate("group", "name image")
    .populate("relatedExpense", "title amount category")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, activities });
});
