import { useState } from "react";
import { toast } from "sonner";
import { Crown, UserMinus } from "lucide-react";
import Avatar from "../UI/Avatar";
import Badge from "../UI/Badge";
import ConfirmDialog from "../UI/ConfirmDialog";
import { formatCurrency } from "../../utils/money";
import { groupsApi } from "../../services/groups";
import { getErrorMessage } from "../../services/api";

export default function GroupMembers({ groupId, members, currency, currentUserId, isAdmin, onChanged }) {
  const [toRemove, setToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);

  async function confirmRemove() {
    setRemoving(true);
    try {
      await groupsApi.removeMember(groupId, toRemove.id);
      toast.success(`${toRemove.name} removed from the group.`);
      setToRemove(null);
      onChanged?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="card divide-y divide-surface-lightBorder dark:divide-surface-darkBorder">
      {members.map((m) => (
        <div key={m.id} className="flex items-center gap-3 px-4 sm:px-5 py-3.5">
          <Avatar name={m.name} src={m.avatar} size={40} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-medium text-gray-900 dark:text-white truncate">
              {m.name}
              {m.role === "admin" && <Crown size={14} className="text-amber-500 shrink-0" />}
            </p>
            <p className="text-xs text-gray-400 truncate">{m.email}</p>
          </div>
          <div className="text-right shrink-0">
            {m.balance === 0 ? (
              <Badge variant="neutral">Settled</Badge>
            ) : (
              <p className={`text-sm font-semibold ${m.balance > 0 ? "text-positive" : "text-negative"}`}>
                {m.balance > 0 ? "gets back " : "owes "}
                {formatCurrency(Math.abs(m.balance), currency)}
              </p>
            )}
          </div>
          {isAdmin && m.id !== currentUserId && (
            <button
              onClick={() => setToRemove(m)}
              className="ml-1 shrink-0 rounded-full p-2 text-gray-400 hover:bg-negative/10 hover:text-negative transition"
              aria-label={`Remove ${m.name}`}
            >
              <UserMinus size={16} />
            </button>
          )}
        </div>
      ))}

      <ConfirmDialog
        open={Boolean(toRemove)}
        onClose={() => setToRemove(null)}
        onConfirm={confirmRemove}
        loading={removing}
        title={`Remove ${toRemove?.name}?`}
        description="They'll lose access to this group. Members with an outstanding balance can't be removed until they're settled up."
        confirmLabel="Remove member"
      />
    </div>
  );
}
