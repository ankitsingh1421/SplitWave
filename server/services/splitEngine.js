const { splitEqually, splitByShares, splitByPercentages } = require("../utils/money");

/**
 * Build the `participants` array (with integer-minor-unit shares) for an
 * expense, given the split type and raw input. Always returns shares that
 * sum EXACTLY to amountMinor — this is validated, not assumed.
 *
 * splitType: 'equal' | 'exact' | 'percentage' | 'shares'
 * participantsInput:
 *   equal:      [{ user }]
 *   exact:      [{ user, amountMinor }]
 *   percentage: [{ user, percentage }]
 *   shares:     [{ user, shares }]
 */
function calculateSplit(amountMinor, splitType, participantsInput) {
  if (!Array.isArray(participantsInput) || participantsInput.length === 0) {
    throw new Error("At least one participant is required");
  }
  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    throw new Error("Expense amount must be a positive integer (minor units)");
  }

  switch (splitType) {
    case "equal": {
      const parts = splitEqually(amountMinor, participantsInput.length);
      return participantsInput.map((p, idx) => ({ user: p.user, share: parts[idx] }));
    }

    case "exact": {
      const total = participantsInput.reduce((sum, p) => sum + p.amountMinor, 0);
      if (total !== amountMinor) {
        throw new Error(
          `Exact split amounts (${total}) must sum to the expense total (${amountMinor})`
        );
      }
      if (participantsInput.some((p) => p.amountMinor < 0)) {
        throw new Error("Exact amounts cannot be negative");
      }
      return participantsInput.map((p) => ({ user: p.user, share: p.amountMinor }));
    }

    case "percentage": {
      const totalPct = participantsInput.reduce((sum, p) => sum + p.percentage, 0);
      if (Math.abs(totalPct - 100) > 0.01) {
        throw new Error(`Percentages must sum to 100 (got ${totalPct})`);
      }
      const parts = splitByPercentages(
        amountMinor,
        participantsInput.map((p) => p.percentage)
      );
      return participantsInput.map((p, idx) => ({ user: p.user, share: parts[idx] }));
    }

    case "shares": {
      if (participantsInput.some((p) => !Number.isFinite(p.shares) || p.shares <= 0)) {
        throw new Error("Shares must be positive numbers");
      }
      const parts = splitByShares(
        amountMinor,
        participantsInput.map((p) => p.shares)
      );
      return participantsInput.map((p, idx) => ({ user: p.user, share: parts[idx] }));
    }

    default:
      throw new Error(`Unknown split type: ${splitType}`);
  }
}

/**
 * Validate the `paidBy` array against the expense amount. Supports multiple
 * payers.
 */
function validatePaidBy(amountMinor, paidBy) {
  if (!Array.isArray(paidBy) || paidBy.length === 0) {
    throw new Error("At least one payer is required");
  }
  const total = paidBy.reduce((sum, p) => sum + p.amount, 0);
  if (total !== amountMinor) {
    throw new Error(
      `Payer amounts (${total}) must sum to the expense total (${amountMinor})`
    );
  }
  if (paidBy.some((p) => p.amount <= 0)) {
    throw new Error("Payer amounts must be positive");
  }
  return true;
}

module.exports = { calculateSplit, validatePaidBy };
