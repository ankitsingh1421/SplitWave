import { Link } from "react-router-dom";
import Logo from "../components/UI/Logo";
import Button from "../components/UI/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface-light dark:bg-surface-dark p-6 text-center">
      <div className="mb-8"><Logo /></div>
      <h1 className="font-display text-6xl font-bold text-gray-200 dark:text-white/10">404</h1>
      <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">Page not found</p>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">That page doesn't exist or may have moved.</p>
      <Link to="/dashboard" className="mt-6"><Button>Back to dashboard</Button></Link>
    </div>
  );
}
