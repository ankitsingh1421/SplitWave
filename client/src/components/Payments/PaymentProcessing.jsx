import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

export default function PaymentProcessing() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-brand-500/20 animate-pulse-ring" />
        <span className="absolute inset-0 rounded-full bg-brand-500/20 animate-pulse-ring [animation-delay:0.4s]" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-white">
          <ShieldCheck size={28} />
        </div>
      </div>

      <h3 className="font-display text-base font-semibold text-gray-900 dark:text-white">
        Processing payment
      </h3>
      <div className="mt-1.5 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-brand-500"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>
      <p className="mt-3 text-sm text-gray-400">Securing your payment…</p>
    </div>
  );
}
