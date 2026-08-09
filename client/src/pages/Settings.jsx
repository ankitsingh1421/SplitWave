import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Moon, Sun, Monitor } from "lucide-react";
import Button from "../components/UI/Button";
import { userApi } from "../services/groups";
import { getErrorMessage } from "../services/api";
import { useThemeStore } from "../context/themeStore";
import { useAuthStore } from "../context/authStore";

const THEMES = [
  { id: "dark", label: "Dark", icon: Moon },
  { id: "light", label: "Light", icon: Sun },
  { id: "system", label: "System", icon: Monitor },
];

export default function Settings() {
  const { theme, setTheme } = useThemeStore();
  const { user, updateUser } = useAuthStore();

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: user.notificationPrefs,
  });

  async function onSubmit(values) {
    try {
      const { data } = await userApi.update({ notificationPrefs: values });
      updateUser(data.user);
      toast.success("Notification preferences saved.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="max-w-xl space-y-8">
      <h1 className="font-display text-2xl font-bold">Settings</h1>

      <div className="card p-5">
        <h3 className="font-display font-semibold mb-4">Appearance</h3>
        <div className="grid grid-cols-3 gap-3">
          {THEMES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTheme(id)}
              className={`flex flex-col items-center gap-2 rounded-xl border py-4 transition ${
                theme === id
                  ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400"
                  : "border-surface-lightBorder dark:border-surface-darkBorder text-gray-500"
              }`}
            >
              <Icon size={20} />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-display font-semibold mb-4">Notifications</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <NotifRow label="Expense added" name="expenseAdded" register={register} />
          <NotifRow label="Payment recorded" name="paymentRecorded" register={register} />
          <NotifRow label="Group invitation" name="groupInvitation" register={register} />
          <NotifRow label="Balance reminders" name="reminder" register={register} />
          <div className="flex justify-end pt-2">
            <Button type="submit" loading={isSubmitting}>Save</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NotifRow({ label, name, register }) {
  return (
    <label className="flex items-center justify-between py-1.5 cursor-pointer">
      <span className="text-sm text-gray-700 dark:text-gray-200">{label}</span>
      <input type="checkbox" className="h-4 w-4 rounded accent-brand-500" {...register(name)} />
    </label>
  );
}
