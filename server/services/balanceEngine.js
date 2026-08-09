/**
 * Balance calculation + debt simplification engine.
 *
 * All amounts in/out of this module are integer minor units.
 * This module never touches the database directly — it is a pure,
 * easily-testable calculation service.
 */

/**
 * Given a list of expenses and payments for a group, compute the net
 * balance (paid - share, plus settlement adjustments) for every member.
 *
 * expenses: [{ paidBy: [{ user, amount }], participants: [{ user, share }] }]
 * payments: [{ payer, recipient, amount, status }]
 *
 * Returns: Map<userId, { paid, share, settledOut, settledIn, net }>
 */
function computeNetBalances({ memberIds, expenses, payments }) {
  const balances = new Map();
  for (const id of memberIds) {
    balances.set(id, { paid: 0, share: 0, settledOut: 0, settledIn: 0, net: 0 });
  }

  const ensure = (id) => {
    if (!balances.has(id)) {
      balances.set(id, { paid: 0, share: 0, settledOut: 0, settledIn: 0, net: 0 });
    }
    return balances.get(id);
  };

  for (const expense of expenses) {
    for (const p of expense.paidBy) {
      const entry = ensure(String(p.user));
      entry.paid += p.amount;
    }
    for (const participant of expense.participants) {
      const entry = ensure(String(participant.user));
      entry.share += participant.share;
    }
  }

  for (const payment of payments) {
    if (payment.status !== "completed") continue;
    const payer = ensure(String(payment.payer));
    const recipient = ensure(String(payment.recipient));
    // Paying someone reduces what you owe (increases your net),
    // and reduces what they're owed (decreases their net).
    payer.settledOut += payment.amount;
    recipient.settledIn += payment.amount;
  }

  for (const entry of balances.values()) {
    entry.net = entry.paid - entry.share + entry.settledOut - entry.settledIn;
  }

  return balances;
}

/**
 * Debt simplification: given net balances, produce the minimum set of
 * transactions (creditor <- debtor : amount) needed to settle everyone up.
 *
 * This is the classic greedy algorithm: repeatedly match the largest debtor
 * with the largest creditor until all balances are zero.
 */
function simplifyDebts(netBalances) {
  // netBalances: Map<userId, netAmount> or array of {user, net}
  const entries = Array.isArray(netBalances)
    ? netBalances.map((e) => ({ user: e.user, net: e.net }))
    : Array.from(netBalances.entries()).map(([user, v]) => ({
        user,
        net: typeof v === "object" ? v.net : v,
      }));

  const creditors = entries
    .filter((e) => e.net > 0)
    .map((e) => ({ ...e }))
    .sort((a, b) => b.net - a.net);
  const debtors = entries
    .filter((e) => e.net < 0)
    .map((e) => ({ ...e, net: -e.net }))
    .sort((a, b) => b.net - a.net);

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.net, creditor.net);

    if (amount > 0) {
      settlements.push({
        from: debtor.user,
        to: creditor.user,
        amount,
      });
    }

    debtor.net -= amount;
    creditor.net -= amount;

    if (debtor.net === 0) i++;
    if (creditor.net === 0) j++;
  }

  return settlements;
}

/**
 * Compute pairwise "who owes whom" directly (non-simplified), useful for
 * showing exact per-expense relationships if ever needed. For the app's
 * main balances views we use the simplified version above.
 */
function computeGroupSummary({ memberIds, expenses, payments }) {
  const balances = computeNetBalances({ memberIds, expenses, payments });
  const totalSpending = expenses.reduce((sum, e) => sum + e.amount, 0);
  const settlements = simplifyDebts(balances);

  return {
    balances, // Map<userId, {paid, share, settledOut, settledIn, net}>
    settlements, // [{from, to, amount}]
    totalSpending,
  };
}

module.exports = {
  computeNetBalances,
  simplifyDebts,
  computeGroupSummary,
};
