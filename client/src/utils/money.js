// Client-side money helpers. Mirrors server/utils/money.js so display
// formatting is always consistent with backend calculations. All amounts
// coming from the API are integer minor units (e.g. paise for INR).

const CURRENCY_SYMBOLS = {
  INR: "\u20B9",
  USD: "$",
  EUR: "\u20AC",
  GBP: "\u00A3",
};

export function formatCurrency(minorUnits, currency = "INR") {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + " ";
  const decimal = Math.abs(minorUnits) / 100;
  const formatted = decimal.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = minorUnits < 0 ? "-" : "";
  return `${sign}${symbol}${formatted}`;
}

export function toMinorUnits(decimalAmount) {
  return Math.round(parseFloat(decimalAmount) * 100);
}

export function toDecimal(minorUnits) {
  return minorUnits / 100;
}

export function currencySymbol(currency = "INR") {
  return CURRENCY_SYMBOLS[currency] || currency + " ";
}
