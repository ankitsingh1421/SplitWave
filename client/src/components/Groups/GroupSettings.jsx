import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import Input from "../UI/Input";
import Button from "../UI/Button";
import { groupsApi } from "../../services/groups";
import { getErrorMessage } from "../../services/api";

const CURRENCIES = ["INR", "USD", "EUR", "GBP"];

export default function GroupSettings({ group, isAdmin, onUpdated }) {
  const navigate = useNavigate();
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, formState: { isSubmitting, isDirty } } = useForm({
    defaultValues: {
      name: group.name,
      description: group.description,
      currency: group.currency,
    },
  });

  async function onSubmit(values) {
    try {
      await groupsApi.update(group._id || group.id, values);
      toast.success("Group updated.");
      onUpdated?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function handleDelete() {
    if (deleteConfirmText !== group.name) return;
    setDeleting(true);
    try {
      await groupsApi.remove(group._id || group.id, deleteConfirmText);
      toast.success("Group deleted.");
      navigate("/groups");
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8 max-w-xl">
      <form onSubmit={handleSubmit(onSubmit)} className="card p-5 space-y-4">
        <h3 className="font-display font-semibold text-gray-900 dark:text-white">Group details</h3>
        <Input label="Group name" disabled={!isAdmin} {...register("name", { required: true })} />
        <div>
          <label className="label">Description</label>
          <textarea rows={2} disabled={!isAdmin} className="input resize-none" {...register("description")} />
        </div>
        <div>
          <label className="label">Currency</label>
          <select className="input" disabled={!isAdmin} {...register("currency")}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {isAdmin && (
          <div className="flex justify-end">
            <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</Button>
          </div>
        )}
        {!isAdmin && (
          <p className="text-xs text-gray-400">Only a group admin can edit these settings.</p>
        )}
      </form>

      {isAdmin && (
        <div className="rounded-2xl border border-negative/30 bg-negative/5 p-5 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-negative shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="font-display font-semibold text-negative">Delete this group</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                This will permanently remove the group and its expense history. This can't be undone.
              </p>
            </div>
          </div>
          <div>
            <label className="label">
              Type <span className="font-semibold">{group.name}</span> to confirm
            </label>
            <Input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} />
          </div>
          <div className="flex justify-end">
            <Button
              variant="danger"
              loading={deleting}
              disabled={deleteConfirmText !== group.name}
              onClick={handleDelete}
            >
              Delete group
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
