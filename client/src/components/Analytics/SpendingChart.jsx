import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format } from "date-fns";
import { formatCurrency } from "../../utils/money";

export default function SpendingChart({ data, currency }) {
  const formatted = data.map((d) => ({
    ...d,
    label: format(new Date(d.month + "-01"), "MMM yy"),
  }));

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={formatted} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="spendingFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#18B394" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#18B394" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-200 dark:text-white/10" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} width={40} tickFormatter={(v) => (v / 100).toFixed(0)} />
          <Tooltip
            formatter={(v) => formatCurrency(v, currency)}
            contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.12)" }}
          />
          <Area type="monotone" dataKey="amount" stroke="#18B394" strokeWidth={2.5} fill="url(#spendingFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
