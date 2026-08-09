export default function Logo({ size = 32, withWordmark = true, className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" rx="18" fill="url(#sw-grad)" />
        <path
          d="M20 40C20 32 26 26 34 26H44"
          stroke="#EAFBF6"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M40 20L48 26L40 32"
          stroke="#EAFBF6"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M44 38C44 30 38 24 30 24H20"
          stroke="#EAFBF6"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M24 44L16 38L24 32"
          stroke="#EAFBF6"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.55"
        />
        <defs>
          <linearGradient id="sw-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#18B394" />
            <stop offset="1" stopColor="#0F766E" />
          </linearGradient>
        </defs>
      </svg>
      {withWordmark && (
        <span className="font-display font-bold text-lg tracking-tight text-gray-900 dark:text-white">
          Split<span className="text-brand-500">Wave</span>
        </span>
      )}
    </div>
  );
}
