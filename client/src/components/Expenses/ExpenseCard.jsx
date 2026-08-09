import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  UtensilsCrossed, Plane, Home, ShoppingBag, ShoppingCart, Clapperboard,
  Zap, Bus, Hotel, Fuel, Receipt,
} from "lucide-react";
import Avatar from "../UI/Avatar";
import { formatCurrency } from "../../utils/money";

const CATEGORY_ICONS = {
  Food: UtensilsCrossed,
  Travel: Plane,
  Rent: Home,
  Groceries: ShoppingCart,
  Shopping: ShoppingBag,
  Entertainment: Clapperboard,
  Utilities: Zap,
  Transport: Bus,
  Hotel: Hotel,
  Fuel: Fuel,
  Other: Receipt,
};

export default function ExpenseCard({ expense, groupId, currentUserId }) {
  const Icon = CATEGORY_ICONS[expense.category] || Receipt;
  const myShare = expense.participants.find(
    (p) => (p.user._id || p.user) === currentUserId
  );
  const iPaid = expense.paidBy.some((p) => (p.user._id || p.user) === currentUserId);
  const payerNames = expense.paidBy.map((p) => p.user.name).join(", ");

  return (
    <Link
      to={`/groups/${groupId}/expenses/${expense._id}`}
      className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-white/[0.03] transition"
    >
      <div className="hidden sm:flex flex-col items-center w-10 shrink-0 text-gray-400">
        <span className="text-[11px] uppercase">{format(new Date(expense.date), "MMM")}</span>
        <span className="text-base font-semibold text-gray-600 dark:text-gray-300">
          {format(new Date(expense.date), "d")}
        </span>
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium text-gray-900 dark:text-white truncate">{expense.title}</p>
        <p className="text-xs text-gray-400 truncate">{payerNames} paid {formatCurrency(expense.amount, expense.currency)}</p>
      </div>

      <div className="text-right shrink-0">
        {myShare ? (
          <>
            <p className={`text-sm font-semibold ${iPaid ? "text-positive" : "text-negative"}`}>
              {iPaid ? "you lent" : "you owe"}
            </p>
            <p className={`text-sm font-semibold ${iPaid ? "text-positive" : "text-negative"}`}>
              {formatCurrency(Math.abs(iPaid ? expense.amount - myShare.share : myShare.share), expense.currency)}
            </p>
          </>
        ) : (
          <p className="text-sm text-gray-400">not involved</p>
        )}
      </div>
    </Link>
  );
}
