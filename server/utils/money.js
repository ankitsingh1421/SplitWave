/**
 * Money utilities.
 *
 * We NEVER do currency math in floating point. Every amount that touches the
 * database or a calculation is stored/passed as an integer number of "minor
 * units" (e.g. paise for INR, cents for USD). Only at the very edge, when
 * formatting for display or parsing a user-typed string, do we convert
 * to/from a decimal string.
 */

const MINOR_UNITS = {
  INR: 2,
  USD: 2,
  EUR: 2,
  GBP: 2,
};

function minorUnitFactor(currency = "INR") {
  const digits = MINOR_UNITS[currency] ?? 2;
  return 10 ** digits;
}

/**
 * Convert a decimal amount (number or string, e.g. 100.5) into an integer
 * number of minor units (e.g. 10050). Rounds to the nearest minor unit to
 * avoid floating point drift.
 */
function toMinorUnits(amount, currency = "INR") {
  const factor = minorUnitFactor(currency);
  const value = typeof amount === "string" ? parseFloat(amount) : amount;
  if (Number.isNaN(value)) {
    throw new Error("Invalid amount");
  }
  return Math.round(value * factor);
}

/**
 * Convert an integer number of minor units back into a decimal number
 * (e.g. 10050 -> 100.5).
 */
function toDecimal(minorUnits, currency = "INR") {
  const factor = minorUnitFactor(currency);
  return minorUnits / factor;
}

const CURRENCY_SYMBOLS = {
  INR: "\u20B9",
  USD: "$",
  EUR: "\u20AC",
  GBP: "\u00A3",
};

/**
 * Format an integer minor-unit amount as a display string, e.g. 1050 -> "₹10.50"
 */
function formatCurrency(minorUnits, currency = "INR") {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + " ";
  const decimal = toDecimal(Math.abs(minorUnits), currency);
  const formatted = decimal.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = minorUnits < 0 ? "-" : "";
  return `${sign}${symbol}${formatted}`;
}

/**
 * Split `totalMinorUnits` into `count` integer parts that sum exactly back
 * to the total, distributing the remainder (in minor units) one-by-one to
 * the first participants so nothing is lost or invented by rounding.
 */
function splitEqually(totalMinorUnits, count) {
  if (count <= 0) throw new Error("count must be > 0");
  const base = Math.floor(totalMinorUnits / count);
  const remainder = totalMinorUnits - base * count;
  const parts = new Array(count).fill(base);
  for (let i = 0; i < remainder; i++) {
    parts[i] += 1;
  }
  return parts;
}

/**
 * Split `totalMinorUnits` by integer share weights (e.g. [1,1,2,1]),
 * distributing rounding remainder to the largest remainders first
 * (largest remainder method) so the split is as fair as possible.
 */
function splitByShares(totalMinorUnits, shares) {
  const totalShares = shares.reduce((a, b) => a + b, 0);
  if (totalShares <= 0) throw new Error("Total shares must be > 0");

  const rawParts = shares.map((s) => (totalMinorUnits * s) / totalShares);
  const floored = rawParts.map(Math.floor);
  let allocated = floored.reduce((a, b) => a + b, 0);
  let remainder = totalMinorUnits - allocated;

  const remainders = rawParts
    .map((raw, idx) => ({ idx, frac: raw - floored[idx] }))
    .sort((a, b) => b.frac - a.frac);

  const result = [...floored];
  for (let i = 0; i < remainder; i++) {
    result[remainders[i % remainders.length].idx] += 1;
  }
  return result;
}

/**
 * Split by percentages (numbers summing to 100, may have decimals).
 */
function splitByPercentages(totalMinorUnits, percentages) {
  const sum = percentages.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 100) > 0.01) {
    throw new Error("Percentages must sum to 100");
  }
  // Convert percentages to integer "shares" at 2 decimal precision to reuse
  // the largest-remainder allocator.
  const shares = percentages.map((p) => Math.round(p * 100));
  return splitByShares(totalMinorUnits, shares);
}

module.exports = {
  toMinorUnits,
  toDecimal,
  formatCurrency,
  splitEqually,
  splitByShares,
  splitByPercentages,
  minorUnitFactor,
};
