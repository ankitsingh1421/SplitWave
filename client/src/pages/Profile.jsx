import { useForm } from "react-hook-form";
import { toast } from "sonner";
import Avatar from "../components/UI/Avatar";
import Input from "../components/UI/Input";
import Button from "../components/UI/Button";
import { userApi } from "../services/groups";
import { getErrorMessage } from "../services/api";
import { useAuthStore } from "../context/authStore";

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const { register, handleSubmit, formState: { isSubmitting, isDirty } } = useForm({
    defaultValues: { name: user.name, phone: user.phone || "", currency: user.currency },
  });

  const pw = useForm();

  async function onSubmit(values) {
    try {
      const { data } = await userApi.update(values);
      updateUser(data.user);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function onChangePassword(values) {
    try {
      await userApi.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      toast.success("Password changed.");
      pw.reset();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="max-w-xl space-y-8">
      <h1 className="font-display text-2xl font-bold">Profile</h1>

      <div className="card p-5 space-y-5">
        <div className="flex items-center gap-4">
          <Avatar name={user.name} src={user.avatar} size={64} />
          <div>
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-gray-400">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full name" {...register("name", { required: true })} />
          <Input label="Phone (optional)" {...register("phone")} />
          <div>
            <label className="label">Currency</label>
            <select className="input" {...register("currency")}>
              {["INR", "USD", "EUR", "GBP"].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</Button>
          </div>
        </form>
      </div>

      <div className="card p-5">
        <h3 className="font-display font-semibold mb-4">Change password</h3>
        <form onSubmit={pw.handleSubmit(onChangePassword)} className="space-y-4">
          <Input label="Current password" type="password" {...pw.register("currentPassword", { required: true })} />
          <Input label="New password" type="password" {...pw.register("newPassword", { required: true, minLength: 8 })} />
          <div className="flex justify-end">
            <Button type="submit" loading={pw.formState.isSubmitting}>Update password</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
