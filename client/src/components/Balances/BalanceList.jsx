import { CheckCircle2 } from "lucide-react";
import BalanceCard from "./BalanceCard";
import EmptyState from "../UI/EmptyState";

export default function BalanceList({ settlements, currency, currentUserId, onSettle, onRemind }) {
  if (settlements.length === 0) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title="Everyone is settled up"
        description="There are no outstanding balances in this group right now."
      />
    );
  }

  return (
    <div className="space-y-3">
      {settlements.map((s, i) => (
        <BalanceCard
          key={i}
          settlement={s}
          currency={currency}
          currentUserId={currentUserId}
          onSettle={onSettle}
          onRemind={onRemind}
        />
      ))}
    </div>
  );
}
