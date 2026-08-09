const Activity = require("../models/Activity");
const Notification = require("../models/Notification");

/**
 * Records an activity entry and (optionally) fans out notifications to
 * other group members. Centralizing this keeps every mutating controller
 * from having to duplicate bookkeeping logic.
 */
async function logActivity({
  group,
  user,
  type,
  title,
  description = "",
  amount = 0,
  currency = "INR",
  relatedExpense = null,
  relatedPayment = null,
  metadata = {},
  notify = [],
}) {
  const activity = await Activity.create({
    group,
    user,
    type,
    title,
    description,
    amount,
    currency,
    relatedExpense,
    relatedPayment,
    metadata,
  });

  if (notify.length) {
    await Notification.insertMany(
      notify.map((recipientId) => ({
        user: recipientId,
        type,
        title,
        message: description,
        relatedGroup: group,
        relatedExpense,
      }))
    );
  }

  return activity;
}

module.exports = { logActivity };
