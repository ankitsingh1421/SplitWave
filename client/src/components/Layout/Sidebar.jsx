import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, UserRound, Activity, Scale, Settings } from "lucide-react";
import Logo from "../UI/Logo";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/groups", label: "Groups", icon: Users },
  { to: "/friends", label: "Friends", icon: UserRound },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/balances", label: "Balances", icon: Scale },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-surface-lightBorder dark:border-surface-darkBorder bg-white dark:bg-surface-darkCard px-4 py-6">
      <div className="px-2 mb-8">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-brand-500/10 text-brand-600 dark:text-brand-400"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-4 text-white">
        <p className="text-sm font-semibold">Split expenses.</p>
        <p className="text-xs text-brand-50/90">Stay balanced. Keep friendships simple.</p>
      </div>
    </aside>
  );
}
