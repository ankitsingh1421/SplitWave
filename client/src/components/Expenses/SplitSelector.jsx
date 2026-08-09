import { useMemo } from "react";
import Avatar from "../UI/Avatar";
import { currencySymbol } from "../../utils/money";

const METHODS = [
  { id: "equal", label: "Equal" },
  { id: "exact", label: "Exact amounts" },
  { id: "percentage", label: "Percentages" },
  { id: "shares", label: "Shares" },
];

/**
 * participants: [{ user, name, avatar, include, amount?, percentage?, shares? }]
 * Reports validity + live remainder so the form can block submission until
 * the split reconciles with the total amount (mirrors backend validation).
 */
export default function SplitSelector({
  splitType,
  onSplitTypeChange,
  participants,
  onParticipantsChange,
  totalAmount,
  currency = "INR",
}) {
  const included = participants.filter((p) => p.include);

  const { remainder, valid } = useMemo(() => {
    if (splitType === "equal") return { remainder: 0, valid: included.length > 0 };
    if (splitType === "exact") {
      const sum = included.reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
      return { remainder: Math.round((totalAmount - sum) * 100) / 100, valid: Math.abs(totalAmount - sum) < 0.01 && included.length > 0 };
    }
    if (splitType === "percentage") {
      const sum = included.reduce((s, p) => s + (parseFloat(p.percentage) || 0), 0);
      return { remainder: Math.round((100 - sum) * 100) / 100, valid: Math.abs(100 - sum) < 0.01 && included.length > 0 };
    }
    if (splitType === "shares") {
      const sum = included.reduce((s, p) => s + (parseFloat(p.shares) || 0), 0);
      return { remainder: 0, valid: sum > 0 && included.length > 0 };
    }
    return { remainder: 0, valid: false };
  }, [splitType, included, totalAmount]);

  function updateParticipant(userId, patch) {
    onParticipantsChange(
      participants.map((p) => (p.user === userId ? { ...p, ...patch } : p))
    );
  }

  const equalShare = included.length ? (totalAmount / included.length).toFixed(2) : "0.00";

  return (
    <div>
      <div className="flex gap-1 rounded-xl bg-gray-100 dark:bg-white/5 p-1 mb-4">
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSplitTypeChange(m.id)}
            className={`flex-1 rounded-lg py-2 text-xs sm:text-sm font-medium transition ${
              splitType === m.id
                ? "bg-white dark:bg-surface-darkCard text-brand-600 dark:text-brand-400 shadow-sm"
                : "text-gray-500"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {participants.map((p) => (
          <div key={p.user} className="flex items-center gap-3">
            <label className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer">
              <input
                type="checkbox"
                checked={p.include}
                onChange={(e) => updateParticipant(p.user, { include: e.target.checked })}
                className="h-4 w-4 rounded accent-brand-500"
              />
              <Avatar name={p.name} src={p.avatar} size={28} />
              <span className="truncate text-sm text-gray-700 dark:text-gray-200">{p.name}</span>
            </label>

            {!p.include ? null : splitType === "equal" ? (
              <span className="text-sm font-medium text-gray-500 shrink-0">
                {currencySymbol(currency)}{equalShare}
              </span>
            ) : splitType === "exact" ? (
              <input
                type="number"
                min="0"
                step="0.01"
                value={p.amount ?? ""}
                onChange={(e) => updateParticipant(p.user, { amount: e.target.value })}
                className="input py-1.5 w-24 text-sm text-right shrink-0"
              />
            ) : splitType === "percentage" ? (
              <div className="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={p.percentage ?? ""}
                  onChange={(e) => updateParticipant(p.user, { percentage: e.target.value })}
                  className="input py-1.5 w-20 text-sm text-right"
                />
                <span className="text-sm text-gray-400">%</span>
              </div>
            ) : (
              <input
                type="number"
                min="1"
                step="1"
                value={p.shares ?? ""}
                onChange={(e) => updateParticipant(p.user, { shares: e.target.value })}
                className="input py-1.5 w-16 text-sm text-right shrink-0"
              />
            )}
          </div>
        ))}
      </div>

      {splitType !== "equal" && splitType !== "shares" && (
        <p className={`mt-3 text-xs font-medium ${Math.abs(remainder) < 0.01 ? "text-positive" : "text-negative"}`}>
          {Math.abs(remainder) < 0.01
            ? "Split matches the total ✓"
            : splitType === "exact"
            ? `${remainder > 0 ? "Remaining" : "Over by"} ${currencySymbol(currency)}${Math.abs(remainder).toFixed(2)}`
            : `${remainder > 0 ? "Remaining" : "Over by"} ${Math.abs(remainder).toFixed(2)}%`}
        </p>
      )}

      {!valid && included.length === 0 && (
        <p className="mt-3 text-xs font-medium text-negative">Select at least one participant.</p>
      )}
    </div>
  );
}

export function isSplitValid(splitType, participants, totalAmount) {
  const included = participants.filter((p) => p.include);
  if (included.length === 0) return false;
  if (splitType === "equal") return true;
  if (splitType === "exact") {
    const sum = included.reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
    return Math.abs(totalAmount - sum) < 0.01;
  }
  if (splitType === "percentage") {
    const sum = included.reduce((s, p) => s + (parseFloat(p.percentage) || 0), 0);
    return Math.abs(100 - sum) < 0.01;
  }
  if (splitType === "shares") {
    return included.every((p) => (parseFloat(p.shares) || 0) > 0);
  }
  return false;
}
