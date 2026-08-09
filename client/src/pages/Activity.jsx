import { useEffect, useState } from "react";
import { activityApi } from "../services/groups";
import ActivityItem from "../components/Activity/ActivityItem";
import EmptyState from "../components/UI/EmptyState";
import { Activity as ActivityIcon } from "lucide-react";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "expenses", label: "Expenses" },
  { id: "payments", label: "Payments" },
  { id: "groups", label: "Groups" },
  { id: "invitations", label: "Invitations" },
];

export default function Activity() {
  const [filter, setFilter] = useState("all");
  const [activities, setActivities] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setActivities(null);
    activityApi.mine({ type: filter, limit: 50 }).then(({ data }) => setActivities(data.activities));
  }, [filter]);

  const filtered = activities?.filter((a) =>
    a.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Activity</h1>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              filter === f.id
                ? "bg-brand-500 text-white"
                : "bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <input
        placeholder="Search activity…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input max-w-sm"
      />

      <div className="card divide-y divide-surface-lightBorder dark:divide-surface-darkBorder">
        {!filtered ? (
          <div className="p-5 text-sm text-gray-400">Loading…</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={ActivityIcon} title="No activity yet." description="Actions across your groups will show up here." />
        ) : (
          filtered.map((a) => <ActivityItem key={a._id} activity={a} showGroup />)
        )}
      </div>
    </div>
  );
}
