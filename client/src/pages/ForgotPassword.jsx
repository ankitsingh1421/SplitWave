import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import Logo from "../components/UI/Logo";
import Input from "../components/UI/Input";
import Button from "../components/UI/Button";
import { authApi } from "../services/auth";
import { getErrorMessage } from "../services/api";

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  async function onSubmit(values) {
    try {
      await authApi.forgotPassword(values.email);
      setSent(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="card p-7">
          {sent ? (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500">
                <MailCheck size={26} />
              </div>
              <h2 className="font-display text-lg font-semibold">Check your email</h2>
              <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                If an account exists for that address, we've sent a link to reset your password.
              </p>
              <Link to="/login" className="mt-6 inline-block text-sm font-medium text-brand-500 hover:text-brand-600">
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <h2 className="font-display text-xl font-bold">Forgot your password?</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Enter your email and we'll send you a reset link.
              </p>
              <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register("email", { required: "Email is required" })}
                />
                <Button type="submit" className="w-full" loading={isSubmitting}>
                  Send reset link
                </Button>
              </form>
              <Link to="/login" className="mt-5 block text-center text-sm font-medium text-brand-500 hover:text-brand-600">
                Back to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
