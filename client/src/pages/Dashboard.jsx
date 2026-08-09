import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowUpRight, ArrowDownRight, Wallet, Users } from "lucide-react";
import { useAuthStore } from "../context/authStore";
import { balancesApi, activityApi } from "../services/groups";
import { groupsApi } from "../services/groups";
import { formatCurrency } from "../utils/money";
import { SkeletonCard } from "../components/UI/Skeleton";
import EmptyState from "../components/UI/EmptyState";
import GroupCard from "../components/Groups/GroupCard";
import ActivityItem from "../components/Activity/ActivityItem";
import CreateGroupModal from "../components/Groups/CreateGroupModal";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const [summary, setSummary] = useState(null);
  const [groups, setGroups] = useState(null);
  const [activity, setActivity] = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  async function load() {
    const [balRes, groupsRes, actRes] = await Promise.all([
      balancesApi.mine(),
      groupsApi.list(),
      activityApi.mine({ limit: 6 }),
    ]);
    setSummary(balRes.data);
    setGroups(groupsRes.data.groups);
    setActivity(actRes.data.activities);
  }

  useEffect(() => {
    load();
  }, []);

  const totalSpending = groups?.reduce((s, g) => s + g.totalSpending, 0) || 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">
            {greeting()}, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Here's where things stand.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={18} /> New Group
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          label="You owe"
          value={summary ? formatCurrency(summary.youOwe, "INR") : null}
          icon={ArrowUpRight}
          tone="negative"
        />
        <SummaryCard
          label="You are owed"
          value={summary ? formatCurrency(summary.youAreOwed, "INR") : null}
          icon={ArrowDownRight}
          tone="positive"
        />
        <SummaryCard
          label="Net balance"
          value={
            summary
              ? `${summary.net < 0 ? "-" : ""}${formatCurrency(Math.abs(summary.net), "INR")}`
              : null
          }
          icon={Wallet}
          tone={summary?.net < 0 ? "negative" : "positive"}
        />
        <SummaryCard
          label="Total spending"
          value={groups ? formatCurrency(totalSpending, "INR") : null}
          icon={Users}
          tone="neutral"
        />
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-semibold text-gray-900 dark:text-white">Recent groups</h2>
          <Link to="/groups" className="text-sm font-medium text-brand-500 hover:text-brand-600">
            View all
          </Link>
        </div>

        {!groups ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : groups.length === 0 ? (
          <EmptyState
            icon={Users}
            title="You haven't created any groups yet."
            description="Create a group to start splitting expenses with friends, roommates, or on a trip."
            action={<button className="btn-primary" onClick={() => setShowCreate(true)}><Plus size={18}/>Create your first group</button>}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.slice(0, 6).map((g) => <GroupCard key={g.id} group={g} />)}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-semibold text-gray-900 dark:text-white">Recent activity</h2>
          <Link to="/activity" className="text-sm font-medium text-brand-500 hover:text-brand-600">
            View all
          </Link>
        </div>
        <div className="card divide-y divide-surface-lightBorder dark:divide-surface-darkBorder">
          {!activity ? (
            <div className="p-5 text-sm text-gray-400">Loading…</div>
          ) : activity.length === 0 ? (
            <EmptyState title="No activity yet." description="Actions across your groups will show up here." />
          ) : (
            activity.map((a) => <ActivityItem key={a._id} activity={a} showGroup />)
          )}
        </div>
      </section>

      <CreateGroupModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => { setShowCreate(false); load(); }}
      />
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon, tone }) {
  const toneClasses = {
    positive: "text-positive",
    negative: "text-negative",
    neutral: "text-gray-700 dark:text-gray-200",
  };
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">{label}</span>
        <Icon size={16} className={toneClasses[tone]} />
      </div>
      {value === null ? (
        <div className="h-7 w-24 animate-pulse rounded bg-gray-200 dark:bg-white/10" />
      ) : (
        <p className={`font-display text-xl sm:text-2xl font-bold ${toneClasses[tone]}`}>{value}</p>
      )}
    </div>
  );
}
