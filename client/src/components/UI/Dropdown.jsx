import { useEffect, useRef, useState } from "react";

export default function Dropdown({ trigger, children, align = "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div
          className={`absolute z-20 mt-2 min-w-[180px] overflow-hidden rounded-xl border border-surface-lightBorder dark:border-surface-darkBorder bg-white dark:bg-surface-darkCard shadow-soft py-1 ${
            align === "right" ? "right-0" : "left-0"
          }`}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function DropdownItem({ children, onClick, danger = false, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm text-left transition hover:bg-gray-100 dark:hover:bg-white/5 ${
        danger ? "text-negative" : "text-gray-700 dark:text-gray-200"
      }`}
    >
      {Icon && <Icon size={16} />}
      {children}
    </button>
  );
}
