import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import {
  Receipt, Pencil, Trash2, HandCoins, PlusCircle, Users, LogIn, UserMinus, Settings,
} from "lucide-react";
import Avatar from "../UI/Avatar";
import { formatCurrency } from "../../utils/money";

const ICONS = {
  expense_created: Receipt,
  expense_edited: Pencil,
  expense_deleted: Trash2,
  payment_recorded: HandCoins,
  group_created: PlusCircle,
  group_updated: Settings,
  group_deleted: Trash2,
  member_joined: LogIn,
  member_invited: Users,
  member_removed: UserMinus,
};

export default function ActivityItem({ activity, showGroup = false }) {
  const Icon = ICONS[activity.type] || Receipt;
  const target = activity.relatedExpense
    ? `/groups/${activity.group?._id || activity.group}/expenses/${activity.relatedExpense._id}`
    : `/groups/${activity.group?._id || activity.group}`;

  const content = (
    <div className="flex items-start gap-3 px-4 sm:px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-white/[0.03] transition">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-brand-500">
        <Icon size={16} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-gray-800 dark:text-gray-100">
          {activity.title}
          {showGroup && activity.group?.name && (
            <span className="text-gray-400"> · {activity.group.name}</span>
          )}
        </p>
        {activity.description && (
          <p className="text-xs text-gray-400 mt-0.5">{activity.description}</p>
        )}
        <p className="text-xs text-gray-400 mt-1">
          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
        </p>
      </div>
      {activity.amount > 0 && (
        <span className="shrink-0 text-sm font-semibold text-gray-700 dark:text-gray-200">
          {formatCurrency(activity.amount, activity.currency || "INR")}
        </span>
      )}
    </div>
  );

  return (
    <Link to={target} className="block">
      {content}
    </Link>
  );
}
