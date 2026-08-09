import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Bell, Search, LogOut, Settings as SettingsIcon, User } from "lucide-react";
import { useAuthStore } from "../../context/authStore";
import Avatar from "../UI/Avatar";
import Dropdown, { DropdownItem } from "../UI/Dropdown";
import Logo from "../UI/Logo";
import { authApi } from "../../services/auth";
import NotificationPanel from "./NotificationPanel";

export default function Topbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);

  async function handleLogout() {
    try {
      await authApi.logout();
    } catch {
      // ignore network errors on logout
    }
    logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-surface-lightBorder dark:border-surface-darkBorder bg-white/90 dark:bg-surface-dark/90 backdrop-blur px-4 sm:px-6 py-3">
      <div className="lg:hidden">
        <Logo size={28} />
      </div>

      <div className="hidden lg:flex items-center gap-2 flex-1 max-w-md">
        <div className="relative w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search groups, expenses, friends…"
            className="input pl-10 py-2 bg-gray-100 dark:bg-white/5 border-transparent"
            onFocus={(e) => e.target.blur()}
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-surface-lightBorder dark:border-surface-darkBorder px-1.5 py-0.5 text-[10px] text-gray-400">
            ⌘K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative">
          <button
            onClick={() => setShowNotifs((s) => !s)}
            className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5 transition"
            aria-label="Notifications"
          >
            <Bell size={19} />
          </button>
          {showNotifs && <NotificationPanel onClose={() => setShowNotifs(false)} />}
        </div>

        <Dropdown
          trigger={
            <button className="flex items-center gap-2 rounded-full p-0.5 hover:ring-2 hover:ring-brand-500/30 transition">
              <Avatar name={user?.name} src={user?.avatar} size={34} />
            </button>
          }
        >
          <div className="px-3.5 py-2.5 border-b border-surface-lightBorder dark:border-surface-darkBorder">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
          <DropdownItem icon={User} onClick={() => navigate("/profile")}>Profile</DropdownItem>
          <DropdownItem icon={SettingsIcon} onClick={() => navigate("/settings")}>Settings</DropdownItem>
          <DropdownItem icon={LogOut} danger onClick={handleLogout}>Log out</DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}
