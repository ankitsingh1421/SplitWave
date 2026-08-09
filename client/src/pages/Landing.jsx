import { Link } from "react-router-dom";
import { ArrowRight, Receipt, Scale, Users } from "lucide-react";
import Logo from "../components/UI/Logo";
import AuthIllustration from "../components/Auth/AuthIllustration";

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface-dark text-white">
      <header className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <Logo />
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-white">Sign in</Link>
          <Link to="/signup" className="btn-primary text-sm py-2">Get started</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-12 sm:pt-20 pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
            Split expenses.
            <br />
            Stay balanced.
            <br />
            <span className="text-brand-400">Keep friendships simple.</span>
          </h1>
          <p className="mt-5 text-lg text-gray-300 max-w-md">
            SplitWave keeps shared costs with roommates, trips, and friends fair and effortless —
            add an expense once, split it your way, settle up in seconds.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup" className="btn-primary">
              Create your account <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary border-white/20 text-white hover:bg-white/10">
              I already have an account
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-3 gap-6 max-w-md">
            <Feature icon={Receipt} label="Any split method" />
            <Feature icon={Scale} label="Auto-simplified debts" />
            <Feature icon={Users} label="Unlimited group size" />
          </div>
        </div>

        <div className="hidden lg:block">
          <AuthIllustration />
        </div>
      </main>
    </div>
  );
}

function Feature({ icon: Icon, label }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
        <Icon size={18} />
      </div>
      <p className="text-sm text-gray-300">{label}</p>
    </div>
  );
}
