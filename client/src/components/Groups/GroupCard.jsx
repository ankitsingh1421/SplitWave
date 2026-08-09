import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/money";
import Avatar from "../UI/Avatar";

export default function GroupCard({ group }) {
  const owes = group.myBalance < 0;
  const settled = group.myBalance === 0;

  return (
    <Link
      to={`/groups/${group.id}`}
      className="card p-5 flex flex-col gap-4 hover:-translate-y-0.5 hover:shadow-soft transition"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500 font-display font-bold text-lg shrink-0">
          {group.name?.[0]?.toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 dark:text-white truncate">{group.name}</p>
          <p className="text-xs text-gray-400">{group.memberCount} members</p>
        </div>
      </div>

      <div className="flex -space-x-2">
        {group.members.slice(0, 5).map((m) => (
          <Avatar key={m.id} name={m.name} src={m.avatar} size={26} />
        ))}
        {group.memberCount > 5 && (
          <div className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-gray-200 dark:bg-white/10 text-[10px] font-medium text-gray-500 ring-2 ring-white dark:ring-surface-darkCard">
            +{group.memberCount - 5}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-surface-lightBorder dark:border-surface-darkBorder">
        <span className="text-xs text-gray-400">
          Total spending {formatCurrency(group.totalSpending, group.currency)}
        </span>
        {settled ? (
          <span className="text-xs font-medium text-gray-400">Settled up</span>
        ) : (
          <span className={`text-sm font-semibold ${owes ? "text-negative" : "text-positive"}`}>
            {owes ? "You owe " : "You're owed "}
            {formatCurrency(Math.abs(group.myBalance), group.currency)}
          </span>
        )}
      </div>
    </Link>
  );
}
