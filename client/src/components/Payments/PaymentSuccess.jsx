import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Button from "../UI/Button";
import { formatCurrency } from "../../utils/money";

export default function PaymentSuccess({ amount, currency, newBalance, onDone }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-positive/15 text-positive"
      >
        <Check size={30} strokeWidth={3} />
      </motion.div>

      <h3 className="font-display text-lg font-semibold text-gray-900 dark:text-white">
        Payment successful
      </h3>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {formatCurrency(amount, currency)} payment recorded
      </p>

      <div className="mt-5 w-full rounded-2xl bg-gray-50 dark:bg-white/5 px-4 py-3.5 text-left">
        <p className="text-xs text-gray-400">New balance</p>
        <p className="text-xl font-bold text-gray-900 dark:text-white">
          {formatCurrency(Math.abs(newBalance), currency)}
          {newBalance !== 0 && (
            <span className="ml-1.5 text-sm font-medium text-gray-400">
              {newBalance < 0 ? "still owed" : "still owed to you"}
            </span>
          )}
        </p>
      </div>

      <Button className="mt-6 w-full" onClick={onDone}>Done</Button>
    </div>
  );
}
