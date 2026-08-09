import { NavLink } from "react-router-dom";

const TABS = [
  { to: "", label: "Overview", end: true },
  { to: "balances", label: "Balances" },
  { to: "activity", label: "Activity" },
  { to: "members", label: "Members" },
];

export default function GroupTabs({ base }) {
  return (
    <div className="flex gap-1 border-b border-surface-lightBorder dark:border-surface-darkBorder overflow-x-auto">
      {TABS.map((t) => (
        <NavLink
          key={t.label}
          to={`${base}${t.to ? "/" + t.to : ""}`}
          end={t.end}
          className={({ isActive }) =>
            `whitespace-nowrap px-4 py-3 text-sm font-medium border-b-2 transition ${
              isActive
                ? "border-brand-500 text-brand-600 dark:text-brand-400"
                : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </div>
  );
}
