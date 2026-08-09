import Avatar from "../UI/Avatar";
import Button from "../UI/Button";
import { formatCurrency } from "../../utils/money";

export default function BalanceCard({ settlement, currency, currentUserId, onSettle, onRemind }) {
  const { from, to, amount } = settlement;
  const involvesMe = from.id === currentUserId || to.id === currentUserId;

  return (
    <div className="card p-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex -space-x-2">
          <Avatar name={from.name} src={from.avatar} size={34} />
          <Avatar name={to.name} src={to.avatar} size={34} />
        </div>
        <p className="text-sm text-gray-700 dark:text-gray-200 min-w-0">
          <span className="font-semibold">{from.id === currentUserId ? "You" : from.name}</span>{" "}
          owe{from.id === currentUserId ? "" : "s"}{" "}
          <span className="font-semibold">{to.id === currentUserId ? "you" : to.name}</span>
          <br />
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {formatCurrency(amount, currency)}
          </span>
        </p>
      </div>

      {involvesMe && (
        <div className="flex gap-2 shrink-0">
          {to.id === currentUserId && (
            <Button variant="secondary" onClick={() => onRemind?.(settlement)}>Remind</Button>
          )}
          <Button onClick={() => onSettle?.(settlement)}>Settle Up</Button>
        </div>
      )}
    </div>
  );
}
