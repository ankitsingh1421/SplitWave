const Payment = require("../models/Payment");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { getPaymentService } = require("../services/paymentService");
const { toMinorUnits, formatCurrency } = require("../utils/money");
const { logActivity } = require("../services/activityService");

exports.createPayment = catchAsync(async (req, res) => {
  const { payer, recipient, amount, note } = req.body;

  if (String(payer) === String(recipient)) {
    throw new ApiError(400, "A payer and recipient can't be the same person.");
  }
  if (!req.group.isMember(payer) || !req.group.isMember(recipient)) {
    throw new ApiError(400, "Both people must be members of this group.");
  }

  const currency = req.group.currency;
  const amountMinor = toMinorUnits(amount, currency);
  if (amountMinor <= 0) {
    throw new ApiError(400, "Payment amount must be greater than zero.");
  }

  const service = getPaymentService();
  const intent = await service.createIntent({ amount: amountMinor, currency });
  const confirmation = await service.confirm({ reference: intent.reference });

  const payment = await Payment.create({
    group: req.group._id,
    payer,
    recipient,
    amount: amountMinor,
    currency,
    status: confirmation.status,
    paymentMethod: intent.provider,
    reference: intent.reference,
    note: note || "",
  });

  await logActivity({
    group: req.group._id,
    user: req.user._id,
    type: "payment_recorded",
    title: `${req.user.name} recorded a payment`,
    description: `${formatCurrency(amountMinor, currency)} settled`,
    amount: amountMinor,
    currency,
    relatedPayment: payment._id,
  });

  const populated = await payment.populate([
    { path: "payer", select: "name avatar" },
    { path: "recipient", select: "name avatar" },
  ]);

  res.status(201).json({ success: true, payment: populated });
});

exports.listPayments = catchAsync(async (req, res) => {
  const payments = await Payment.find({ group: req.group._id })
    .populate("payer", "name avatar")
    .populate("recipient", "name avatar")
    .sort({ createdAt: -1 });

  res.json({ success: true, payments });
});
