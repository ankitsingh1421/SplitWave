import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Receipt } from "lucide-react";
import Modal from "../UI/Modal";
import Button from "../UI/Button";
import Input from "../UI/Input";
import Avatar from "../UI/Avatar";
import SplitSelector, { isSplitValid } from "./SplitSelector";
import { groupsApi, expensesApi } from "../../services/groups";
import { getErrorMessage } from "../../services/api";
import { currencySymbol } from "../../utils/money";

const CATEGORIES = [
  "Food", "Travel", "Rent", "Groceries", "Shopping",
  "Entertainment", "Utilities", "Transport", "Hotel", "Fuel", "Other",
];

export default function AddExpenseModal({ open, onClose, group, members, onSaved, editingExpense }) {
  const isEditing = Boolean(editingExpense);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [paidBy, setPaidBy] = useState(members?.[0]?.id || "");
  const [splitType, setSplitType] = useState("equal");
  const [participants, setParticipants] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const base = members.map((m) => ({
      user: m.id,
      name: m.name,
      avatar: m.avatar,
      include: true,
      amount: "",
      percentage: "",
      shares: "1",
    }));

    if (isEditing) {
      setTitle(editingExpense.title);
      setAmount((editingExpense.amount / 100).toString());
      setCategory(editingExpense.category);
      setDate(new Date(editingExpense.date).toISOString().slice(0, 10));
      setNotes(editingExpense.notes || "");
      setPaidBy(editingExpense.paidBy[0]?.user._id || editingExpense.paidBy[0]?.user);
      setSplitType(editingExpense.splitType);
      const includedIds = new Set(editingExpense.participants.map((p) => p.user._id || p.user));
      setParticipants(
        base.map((p) => {
          const match = editingExpense.participants.find(
            (ep) => (ep.user._id || ep.user) === p.user
          );
          return {
            ...p,
            include: includedIds.has(p.user),
            amount: match ? (match.share / 100).toFixed(2) : "",
            percentage: match ? ((match.share / editingExpense.amount) * 100).toFixed(2) : "",
            shares: "1",
          };
        })
      );
    } else {
      setTitle("");
      setAmount("");
      setCategory("Food");
      setDate(new Date().toISOString().slice(0, 10));
      setNotes("");
      setPaidBy(members?.[0]?.id || "");
      setSplitType("equal");
      setParticipants(base);
    }
  }, [open, isEditing, editingExpense, members]);

  const totalAmount = parseFloat(amount) || 0;
  const valid =
    title.trim() &&
    totalAmount > 0 &&
    paidBy &&
    isSplitValid(splitType, participants, totalAmount);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid) {
      toast.error("Please check the amount, payer, and split before saving.");
      return;
    }
    setSubmitting(true);
    try {
      const included = participants.filter((p) => p.include);
      const payload = {
        title: title.trim(),
        amount: totalAmount,
        category,
        date,
        notes,
        paidBy: [{ user: paidBy, amount: totalAmount }],
        splitType,
        participants: included.map((p) => ({
          user: p.user,
          amount: splitType === "exact" ? parseFloat(p.amount) || 0 : undefined,
          percentage: splitType === "percentage" ? parseFloat(p.percentage) || 0 : undefined,
          shares: splitType === "shares" ? parseFloat(p.shares) || 1 : undefined,
        })),
      };

      if (isEditing) {
        await expensesApi.update(editingExpense._id, payload);
        toast.success("Expense updated.");
      } else {
        await groupsApi.addExpense(group.id || group._id, payload);
        toast.success("Expense added.");
      }
      onSaved?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? "Edit expense" : "Add expense"} size="lg">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="grid sm:grid-cols-3 gap-4">
          <Input
            label="Expense title"
            placeholder="Dinner"
            className="sm:col-span-2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div>
            <label className="label">Amount</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                {currencySymbol(group.currency)}
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                className="input pl-8"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Category</label>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div>
          <label className="label">Paid by</label>
          <div className="flex flex-wrap gap-2">
            {members.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => setPaidBy(m.id)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                  paidBy === m.id
                    ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400"
                    : "border-surface-lightBorder dark:border-surface-darkBorder text-gray-600 dark:text-gray-300"
                }`}
              >
                <Avatar name={m.name} src={m.avatar} size={20} />
                {m.name.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Split between</label>
          <SplitSelector
            splitType={splitType}
            onSplitTypeChange={setSplitType}
            participants={participants}
            onParticipantsChange={setParticipants}
            totalAmount={totalAmount}
            currency={group.currency}
          />
        </div>

        <div>
          <label className="label">Notes (optional)</label>
          <textarea
            rows={2}
            className="input resize-none"
            placeholder="Add a note…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-dashed border-surface-lightBorder dark:border-surface-darkBorder px-3.5 py-3 text-xs text-gray-400">
          <span className="flex items-center gap-1.5"><Receipt size={14}/> Receipt upload</span>
          <span>Coming soon</span>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={submitting} disabled={!valid}>
            {isEditing ? "Save changes" : "Add Expense"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
