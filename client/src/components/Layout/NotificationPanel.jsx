import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { BellOff, CheckCheck } from "lucide-react";
import { notificationsApi } from "../../services/groups";

export default function NotificationPanel({ onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    notificationsApi
      .list()
      .then(({ data }) => active && setNotifications(data.notifications))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function markAllRead() {
    await notificationsApi.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return (
    <div
      className="absolute right-0 mt-2 w-80 sm:w-96 max-h-[70vh] overflow-y-auto rounded-2xl border border-surface-lightBorder dark:border-surface-darkBorder bg-white dark:bg-surface-darkCard shadow-soft z-30"
      onMouseLeave={onClose}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-surface-lightBorder dark:border-surface-darkBorder">
        <h3 className="font-display text-sm font-semibold">Notifications</h3>
        <button
          onClick={markAllRead}
          className="flex items-center gap-1 text-xs font-medium text-brand-500 hover:text-brand-600"
        >
          <CheckCheck size={14} /> Mark all read
        </button>
      </div>

      {loading ? (
        <div className="p-6 text-center text-sm text-gray-400">Loading…</div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <BellOff size={22} className="text-gray-300" />
          <p className="text-sm text-gray-400">No notifications yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-surface-lightBorder dark:divide-surface-darkBorder">
          {notifications.map((n) => (
            <li
              key={n._id}
              className={`px-4 py-3 text-sm ${!n.read ? "bg-brand-500/5" : ""}`}
            >
              <p className="font-medium text-gray-800 dark:text-gray-100">{n.title}</p>
              {n.message && <p className="text-gray-500 dark:text-gray-400">{n.message}</p>}
              <p className="mt-1 text-xs text-gray-400">
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
