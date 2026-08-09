import { useCallback, useEffect, useState } from "react";
import { Routes, Route, useParams, useNavigate, useLocation } from "react-router-dom";
import { Plus, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { groupsApi } from "../services/groups";
import { getErrorMessage } from "../services/api";
import { useAuthStore } from "../context/authStore";
import { formatCurrency } from "../utils/money";

import GroupHeader from "../components/Groups/GroupHeader";
import GroupTabs from "../components/Groups/GroupTabs";
import GroupMembers from "../components/Groups/GroupMembers";
import GroupSettings from "../components/Groups/GroupSettings";
import InviteModal from "../components/Groups/InviteModal";
import ExpenseCard from "../components/Expenses/ExpenseCard";
import AddExpenseModal from "../components/Expenses/AddExpenseModal";
import BalanceList from "../components/Balances/BalanceList";
import SettlementModal from "../components/Payments/SettlementModal";
import ActivityItem from "../components/Activity/ActivityItem";
import SpendingChart from "../components/Analytics/SpendingChart";
import CategoryChart from "../components/Analytics/CategoryChart";
import EmptyState from "../components/UI/EmptyState";
import ConfirmDialog from "../components/UI/ConfirmDialog";
import { Receipt, Scale } from "lucide-react";

export default function GroupDetail() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  const [group, setGroup] = useState(null);
  const [balances, setBalances] = useState(null);
  const [showInvite, setShowInvite] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [settlement, setSettlement] = useState(undefined); // undefined=closed

  const load = useCallback(async () => {
    try {
      const [{ data: groupData }, { data: balData }] = await Promise.all([
        groupsApi.get(groupId),
        groupsApi.balances(groupId),
      ]);
      setGroup(groupData.group);
      setBalances(balData);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [groupId]);

  useEffect(() => {
    load();
  }, [load]);

  if (!group || !balances) {
    return <div className="py-20 text-center text-sm text-gray-400">Loading group…</div>;
  }

  const members = group.members.map((m) => ({
    id: m.user._id,
    name: m.user.name,
    avatar: m.user.avatar,
    role: m.role,
  }));
  const isAdmin = group.members.some((m) => m.user._id === user.id && m.role === "admin");
  const myBalance = balances.balances.find((b) => b.user.id === user.id)?.net || 0;

  const base = `/groups/${groupId}`;

  return (
    <div className="space-y-6">
      <GroupHeader
        group={group}
        onInvite={() => setShowInvite(true)}
        onMembers={() => navigate(`${base}/members`)}
        onSettings={() => navigate(`${base}/settings`)}
        onDelete={() => setShowDelete(true)}
      />

      <div className="card p-5 flex items-center justify-between flex-wrap gap-4">
        <div className="flex gap-8">
          <div>
            <p className="text-xs text-gray-400">You owe</p>
            <p className="text-lg font-bold text-negative">
              {formatCurrency(myBalance < 0 ? Math.abs(myBalance) : 0, group.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400">You are owed</p>
            <p className="text-lg font-bold text-positive">
              {formatCurrency(myBalance > 0 ? myBalance : 0, group.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Net</p>
            <p className={`text-lg font-bold ${myBalance < 0 ? "text-negative" : "text-positive"}`}>
              {myBalance < 0 ? "-" : ""}{formatCurrency(Math.abs(myBalance), group.currency)}
            </p>
          </div>
        </div>
        <button className="btn-primary" onClick={() => setShowAddExpense(true)}>
          <Plus size={18} /> Add Expense
        </button>
      </div>

      <GroupTabs base={base} />

      <Routes>
        <Route
          index
          element={<OverviewTab group={group} balances={balances} groupId={groupId} currentUserId={user.id} onAddExpense={() => setShowAddExpense(true)} />}
        />
        <Route
          path="balances"
          element={
            <BalanceList
              settlements={balances.settlements}
              currency={group.currency}
              currentUserId={user.id}
              onSettle={(s) => setSettlement(s)}
              onRemind={(s) => toast.success(`Reminder sent to ${s.from.name}.`)}
            />
          }
        />
        <Route path="activity" element={<GroupActivityTab groupId={groupId} />} />
        <Route
          path="members"
          element={
            <GroupMembers
              groupId={groupId}
              members={balances.balances.map((b) => ({
                id: b.user.id,
                name: b.user.name,
                avatar: b.user.avatar,
                email: group.members.find((m) => m.user._id === b.user.id)?.user.email,
                role: group.members.find((m) => m.user._id === b.user.id)?.role,
                balance: b.net,
              }))}
              currency={group.currency}
              currentUserId={user.id}
              isAdmin={isAdmin}
              onChanged={load}
            />
          }
        />
        <Route
          path="settings"
          element={<GroupSettings group={group} isAdmin={isAdmin} onUpdated={load} />}
        />
      </Routes>

      <AddExpenseModal
        open={showAddExpense}
        onClose={() => setShowAddExpense(false)}
        group={group}
        members={members}
        onSaved={() => { setShowAddExpense(false); load(); }}
      />
      <InviteModal open={showInvite} onClose={() => setShowInvite(false)} groupId={groupId} />
      <SettlementModal
        open={settlement !== undefined}
        onClose={() => setSettlement(undefined)}
        group={group}
        members={members}
        settlement={settlement}
        currentUserId={user.id}
        onSettled={load}
      />
      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={() => navigate(`${base}/settings`)}
        title={`Delete ${group.name}?`}
        description="Head to Group settings to confirm deletion by typing the group name."
        confirmLabel="Go to settings"
        variant="primary"
      />
    </div>
  );
}

function OverviewTab({ group, balances, groupId, currentUserId, onAddExpense }) {
  const [expenses, setExpenses] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    groupsApi.expenses(groupId, { limit: 20 }).then(({ data }) => setExpenses(data.expenses));
    groupsApi.analytics(groupId).then(({ data }) => setAnalytics(data));
  }, [groupId]);

  const myShareTotal = analytics?.memberContribution.reduce((s, m) => s + m.amount, 0);

  return (
    <div className="space-y-6">
      {analytics && analytics.totalSpending > 0 && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 size={16} className="text-brand-500" />
              <h3 className="font-display font-semibold text-sm">Spending over time</h3>
            </div>
            {analytics.monthlySpending.length > 0 ? (
              <SpendingChart data={analytics.monthlySpending} currency={group.currency} />
            ) : (
              <p className="py-10 text-center text-sm text-gray-400">Not enough data yet.</p>
            )}
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 size={16} className="text-brand-500" />
              <h3 className="font-display font-semibold text-sm">By category</h3>
            </div>
            <CategoryChart data={analytics.categoryBreakdown} currency={group.currency} />
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-lightBorder dark:border-surface-darkBorder">
          <h3 className="font-display font-semibold">Expenses</h3>
          <span className="text-sm text-gray-400">
            Total spending {formatCurrency(balances.totalSpending, group.currency)}
          </span>
        </div>
        {!expenses ? (
          <div className="p-5 text-sm text-gray-400">Loading…</div>
        ) : expenses.length === 0 ? (
          <div className="p-2">
            <EmptyState
              icon={Receipt}
              title="No expenses yet."
              description="Add your first expense to start tracking who owes what."
              action={<button className="btn-primary" onClick={onAddExpense}><Plus size={18}/>Add Expense</button>}
            />
          </div>
        ) : (
          <div className="divide-y divide-surface-lightBorder dark:divide-surface-darkBorder">
            {expenses.map((e) => (
              <ExpenseCard key={e._id} expense={e} groupId={groupId} currentUserId={currentUserId} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GroupActivityTab({ groupId }) {
  const [activities, setActivities] = useState(null);

  useEffect(() => {
    groupsApi.activity(groupId).then(({ data }) => setActivities(data.activities));
  }, [groupId]);

  return (
    <div className="card divide-y divide-surface-lightBorder dark:divide-surface-darkBorder">
      {!activities ? (
        <div className="p-5 text-sm text-gray-400">Loading…</div>
      ) : activities.length === 0 ? (
        <EmptyState icon={Scale} title="No activity yet." description="Actions in this group will show up here." />
      ) : (
        activities.map((a) => <ActivityItem key={a._id} activity={a} />)
      )}
    </div>
  );
}
