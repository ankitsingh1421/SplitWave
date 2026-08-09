import { useForm } from "react-hook-form";
import { toast } from "sonner";
import Modal from "../UI/Modal";
import Input from "../UI/Input";
import Button from "../UI/Button";
import { groupsApi } from "../../services/groups";
import { getErrorMessage } from "../../services/api";

const CURRENCIES = ["INR", "USD", "EUR", "GBP"];

export default function CreateGroupModal({ open, onClose, onCreated }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { currency: "INR" },
  });

  async function onSubmit(values) {
    try {
      const { data } = await groupsApi.create(values);
      toast.success("Group created.");
      reset();
      onCreated?.(data.group);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create a group">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Group name"
          placeholder="Goa Trip 2026"
          error={errors.name?.message}
          {...register("name", { required: "Group name is required" })}
        />
        <div>
          <label className="label">Description</label>
          <textarea
            rows={2}
            placeholder="What's this group for?"
            className="input resize-none"
            {...register("description")}
          />
        </div>
        <div>
          <label className="label">Currency</label>
          <select className="input" {...register("currency")}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isSubmitting}>Create Group</Button>
        </div>
      </form>
    </Modal>
  );
}
