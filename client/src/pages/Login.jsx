import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Logo from "../components/UI/Logo";
import Input from "../components/UI/Input";
import Button from "../components/UI/Button";
import GoogleButton from "../components/Auth/GoogleButton";
import { authApi } from "../services/auth";
import { getErrorMessage } from "../services/api";
import { useAuthStore } from "../context/authStore";
import AuthIllustration from "../components/Auth/AuthIllustration";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((s) => s.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(values) {
    try {
      const { data } = await authApi.login(values);
      setAuth(data.user, data.token);
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      navigate(location.state?.from?.pathname || "/dashboard");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-surface-dark">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-brand-700 via-brand-600 to-brand-900 text-white relative overflow-hidden">
        <Logo withWordmark className="[&_span]:text-white [&_span_span]:text-brand-100" />
        <div className="relative z-10">
          <h1 className="font-display text-4xl font-bold leading-tight max-w-md">
            Split expenses. Stay balanced.
            <br />
            Keep friendships simple.
          </h1>
          <p className="mt-4 max-w-sm text-brand-50/80">
            Track shared costs with roommates, trips, and friends — and always know exactly
            where you stand.
          </p>
        </div>
        <AuthIllustration />
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10 bg-surface-light dark:bg-surface-dark">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo />
          </div>

          <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Sign in to keep splitting.</p>

          <form className="mt-7 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email", { required: "Email is required" })}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register("password", { required: "Password is required" })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3.5 top-[38px] text-gray-400 hover:text-gray-600"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm font-medium text-brand-500 hover:text-brand-600">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Sign In
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-surface-lightBorder dark:bg-surface-darkBorder" />
            <span className="text-xs text-gray-400">or</span>
            <div className="h-px flex-1 bg-surface-lightBorder dark:bg-surface-darkBorder" />
          </div>

          <GoogleButton />

          <p className="mt-7 text-center text-sm text-gray-500 dark:text-gray-400">
            New here?{" "}
            <Link to="/signup" className="font-medium text-brand-500 hover:text-brand-600">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
