import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { expensesApi } from "../services/groups";
import { getErrorMessage } from "../services/api";
import { useAuthStore } from "../context/authStore";
import { formatCurrency } from "../utils/money";
import Avatar from "../components/UI/Avatar";
import Button from "../components/UI/Button";
import ConfirmDialog from "../components/UI/ConfirmDialog";
import AddExpenseModal from "../components/Expenses/AddExpenseModal";

export default function ExpenseDetail() {
  const { groupId, expenseId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [expense, setExpense] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoadError(null);
    expensesApi
      .get(expenseId)
      .then(({ data }) => setExpense(data.expense))
      .catch((err) => {
        const message = getErrorMessage(err);
        setLoadError(message);
        toast.error(message);
      });
  }, [expenseId]);

  useEffect(load, [load]);

  async function handleDelete() {
    setDeleting(true);
    try {
      await expensesApi.remove(expenseId);
      toast.success("Expense deleted and balances recalculated.");
      navigate(`/groups/${groupId}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  }

  if (loadError) {
    return (
      <div className="py-20 text-center text-sm text-red-500">
        <p>{loadError}</p>
        <button onClick={load} className="mt-4 rounded-full bg-brand-500 px-4 py-2 text-white">
          Retry
        </button>
      </div>
    );
  }

  if (!expense) {
    return <div className="py-20 text-center text-sm text-gray-400">Loading…</div>;
  }

  const myShare = expense.participants.find((p) => p.user._id === user.id);
  const iPaid = expense.paidBy.some((p) => p.user._id === user.id);

  const members =
    expense.group?.members?.map?.((m) => ({
      id: m.user?._id || m.user,
      name: m.user?.name,
      avatar: m.user?.avatar,
    })) || [];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(`/groups/${groupId}`)} className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5">
          <ArrowLeft size={20} />
        </button>
        <h1 className="font-display text-lg font-bold">Expense details</h1>
      </div>

      <div className="card p-6 text-center">
        <p className="text-sm text-gray-400">{expense.category}</p>
        <h2 className="font-display text-2xl font-bold mt-1">{expense.title}</h2>
        <p className="font-display text-4xl font-bold mt-3 text-gray-900 dark:text-white">
          {formatCurrency(expense.amount, expense.currency)}
        </p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Paid by {expense.paidBy.map((p) => p.user.name).join(", ")} on {format(new Date(expense.date), "d MMM yyyy")}
        </p>
        {myShare && (
          <p className={`mt-3 inline-block rounded-full px-3 py-1.5 text-sm font-semibold ${iPaid ? "bg-positive/10 text-positive" : "bg-negative/10 text-negative"}`}>
            {iPaid
              ? `You lent ${formatCurrency(expense.amount - myShare.share, expense.currency)}`
              : `You owe ${formatCurrency(myShare.share, expense.currency)}`}
          </p>
        )}
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-surface-lightBorder dark:border-surface-darkBorder">
          <h3 className="font-display font-semibold text-sm">People</h3>
        </div>
        <div className="divide-y divide-surface-lightBorder dark:divide-surface-darkBorder">
          {expense.participants.map((p) => {
            const payer = expense.paidBy.find((pb) => pb.user._id === p.user._id);
            return (
              <div key={p.user._id} className="flex items-center gap-3 px-5 py-3.5">
                <Avatar name={p.user.name} src={p.user.avatar} size={36} />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">{p.user.name}</p>
                  {payer && <p className="text-xs text-gray-400">Paid {formatCurrency(payer.amount, expense.currency)}</p>}
                </div>
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Share {formatCurrency(p.share, expense.currency)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {expense.notes && (
        <div className="card p-5">
          <h3 className="font-display font-semibold text-sm mb-1.5">Notes</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{expense.notes}</p>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={() => setShowEdit(true)}>
          <Pencil size={16} /> Edit
        </Button>
        <Button variant="danger" className="flex-1" onClick={() => setShowDelete(true)}>
          <Trash2 size={16} /> Delete
        </Button>
      </div>

      {members.length > 0 && (
        <AddExpenseModal
          open={showEdit}
          onClose={() => setShowEdit(false)}
          group={expense.group}
          members={members}
          editingExpense={expense}
          onSaved={() => { setShowEdit(false); load(); }}
        />
      )}

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this expense?"
        description="This will recalculate the group's balances. This can't be undone."
        confirmLabel="Delete expense"
      />
    </div>
  );
}
