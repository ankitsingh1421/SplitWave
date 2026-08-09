function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");
}

const PALETTE = [
  "bg-brand-500", "bg-indigo-500", "bg-amber-500", "bg-rose-500",
  "bg-sky-500", "bg-violet-500", "bg-emerald-500", "bg-pink-500",
];

function colorFor(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

export default function Avatar({ name, src, size = 36, className = "" }) {
  const dim = { width: size, height: size, fontSize: size * 0.38 };
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={dim}
        className={`rounded-full object-cover ring-2 ring-white dark:ring-surface-darkCard ${className}`}
      />
    );
  }
  return (
    <div
      style={dim}
      className={`flex items-center justify-center rounded-full font-semibold text-white ring-2 ring-white dark:ring-surface-darkCard ${colorFor(
        name
      )} ${className}`}
      title={name}
    >
      {initials(name) || "?"}
    </div>
  );
}
