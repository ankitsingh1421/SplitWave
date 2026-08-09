import { NavLink } from "react-router-dom";
import { Users, UserRound, Activity, CircleUserRound } from "lucide-react";

const NAV = [
  { to: "/groups", label: "Groups", icon: Users },
  { to: "/friends", label: "Friends", icon: UserRound },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/profile", label: "Account", icon: CircleUserRound },
];

export default function MobileNavbar() {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-surface-lightBorder dark:border-surface-darkBorder bg-white/95 dark:bg-surface-darkCard/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around px-2 py-2">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-[11px] font-medium transition ${
                isActive ? "text-brand-500" : "text-gray-400"
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
