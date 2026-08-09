const VARIANTS = {
  positive: "bg-positive/10 text-positive",
  negative: "bg-negative/10 text-negative",
  neutral: "bg-gray-200/60 text-gray-600 dark:bg-white/10 dark:text-gray-300",
  brand: "bg-brand-500/10 text-brand-600 dark:text-brand-400",
  warn: "bg-warn/10 text-amber-600 dark:text-amber-400",
};

export default function Badge({ children, variant = "neutral", className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
