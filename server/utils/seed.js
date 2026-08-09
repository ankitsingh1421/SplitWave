/**
 * Seeds the database with demo users, a group, expenses, payments and
 * activity so the UI can be explored immediately.
 *
 * Usage: npm run seed
 */
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const User = require("../models/User");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Payment = require("../models/Payment");
const Activity = require("../models/Activity");

const { toMinorUnits } = require("./money");
const { calculateSplit } = require("../services/splitEngine");

const DEMO_PASSWORD = "Demo1234";

async function run() {
  await connectDB();
  console.log("[seed] clearing existing demo-relevant collections...");
  await Promise.all([
    User.deleteMany({ email: { $regex: /@splitwave\.demo$/ } }),
  ]);

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const people = [
    { name: "Ankit Singh", email: "ankit@splitwave.demo" },
    { name: "Kavya Srinivasan", email: "kavya@splitwave.demo" },
    { name: "Rahul Sharma", email: "rahul@splitwave.demo" },
    { name: "Priya Verma", email: "priya@splitwave.demo" },
    { name: "Arjun Mehta", email: "arjun@splitwave.demo" },
  ];

  const users = await User.insertMany(
    people.map((p) => ({ ...p, passwordHash, currency: "INR" }))
  );
  const [ankit, kavya, rahul, priya, arjun] = users;
  console.log(`[seed] created ${users.length} demo users (password: ${DEMO_PASSWORD})`);

  const group = await Group.create({
    name: "Goa Trip 2026",
    description: "Beach house, bikes, and way too much seafood.",
    currency: "INR",
    createdBy: ankit._id,
    members: [
      { user: ankit._id, role: "admin" },
      { user: kavya._id, role: "member" },
      { user: rahul._id, role: "member" },
      { user: priya._id, role: "member" },
      { user: arjun._id, role: "member" },
    ],
  });

  const memberIds = [ankit._id, kavya._id, rahul._id, priya._id, arjun._id];

  async function addExpense({ title, amountRupees, category, paidByUser, date }) {
    const amountMinor = toMinorUnits(amountRupees, "INR");
    const participants = calculateSplit(
      amountMinor,
      "equal",
      memberIds.map((user) => ({ user }))
    );
    const expense = await Expense.create({
      group: group._id,
      title,
      amount: amountMinor,
      currency: "INR",
      category,
      paidBy: [{ user: paidByUser, amount: amountMinor }],
      participants,
      splitType: "equal",
      createdBy: paidByUser,
      date,
    });
    await Activity.create({
      group: group._id,
      user: paidByUser,
      type: "expense_created",
      title: `${users.find((u) => String(u._id) === String(paidByUser)).name} added ${title}`,
      amount: amountMinor,
      currency: "INR",
      relatedExpense: expense._id,
      createdAt: date,
    });
    return expense;
  }

  const now = Date.now();
  const daysAgo = (n) => new Date(now - n * 24 * 60 * 60 * 1000);

  await addExpense({
    title: "Bike Rentals",
    amountRupees: 26600,
    category: "Transport",
    paidByUser: kavya._id,
    date: daysAgo(6),
  });
  await addExpense({
    title: "Groceries",
    amountRupees: 2163,
    category: "Groceries",
    paidByUser: rahul._id,
    date: daysAgo(5),
  });
  await addExpense({
    title: "Beach House Rent",
    amountRupees: 21000,
    category: "Rent",
    paidByUser: ankit._id,
    date: daysAgo(7),
  });
  await addExpense({
    title: "Birthday Cake",
    amountRupees: 400,
    category: "Food",
    paidByUser: priya._id,
    date: daysAgo(3),
  });
  await addExpense({
    title: "Gas Cylinder",
    amountRupees: 400,
    category: "Utilities",
    paidByUser: arjun._id,
    date: daysAgo(2),
  });
  await addExpense({
    title: "Seafood Dinner",
    amountRupees: 4800,
    category: "Food",
    paidByUser: kavya._id,
    date: daysAgo(1),
  });

  // A partial settlement so the balances page has something interesting.
  const payment = await Payment.create({
    group: group._id,
    payer: rahul._id,
    recipient: kavya._id,
    amount: toMinorUnits(5000, "INR"),
    currency: "INR",
    status: "completed",
    paymentMethod: "mock",
    reference: "SEED-DEMO-PAYMENT",
    note: "Partial settle-up",
  });
  await Activity.create({
    group: group._id,
    user: rahul._id,
    type: "payment_recorded",
    title: `${rahul.name} recorded a payment`,
    description: "₹5,000.00 settled",
    amount: payment.amount,
    currency: "INR",
    relatedPayment: payment._id,
  });

  console.log("[seed] created group 'Goa Trip 2026' with 6 expenses + 1 payment");
  console.log("[seed] demo login: ankit@splitwave.demo / " + DEMO_PASSWORD);
  console.log("[seed] (or kavya@ / rahul@ / priya@ / arjun@splitwave.demo)");

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("[seed] failed:", err);
  process.exit(1);
});
