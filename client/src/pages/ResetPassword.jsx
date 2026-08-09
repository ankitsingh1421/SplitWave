import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { toast } from "sonner";
import Logo from "../components/UI/Logo";
import Input from "../components/UI/Input";
import Button from "../components/UI/Button";
import { authApi } from "../services/auth";
import { getErrorMessage } from "../services/api";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") || "";
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  async function onSubmit(values) {
    try {
      await authApi.resetPassword(token, values.password);
      toast.success("Password updated. Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="card p-7">
          <h2 className="font-display text-xl font-bold">Set a new password</h2>
          {!token && (
            <p className="mt-2 text-sm text-negative">
              This link is missing its reset token. Please use the link from your email, or{" "}
              <Link to="/forgot-password" className="underline">request a new one</Link>.
            </p>
          )}
          <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input
              label="New password"
              type="password"
              placeholder="At least 8 characters"
              error={errors.password?.message}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Must be at least 8 characters" },
              })}
            />
            <Input
              label="Confirm new password"
              type="password"
              error={errors.confirm?.message}
              {...register("confirm", {
                validate: (v) => v === watch("password") || "Passwords do not match",
              })}
            />
            <Button type="submit" className="w-full" loading={isSubmitting} disabled={!token}>
              Update password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
