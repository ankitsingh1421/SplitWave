import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { balancesApi } from "../services/groups";
import { formatCurrency } from "../utils/money";
import Avatar from "../components/UI/Avatar";
import EmptyState from "../components/UI/EmptyState";
import { Link } from "react-router-dom";

export default function Balances() {
  const [data, setData] = useState(null);

  useEffect(() => {
    balancesApi.mine().then(({ data }) => setData(data));
  }, []);

  if (!data) return <div className="py-20 text-center text-sm text-gray-400">Loading…</div>;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold">Balances</h1>

      <div className="card p-5 flex gap-8">
        <div>
          <p className="text-xs text-gray-400">You owe</p>
          <p className="text-xl font-bold text-negative">{formatCurrency(data.youOwe, "INR")}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">You are owed</p>
          <p className="text-xl font-bold text-positive">{formatCurrency(data.youAreOwed, "INR")}</p>
        </div>
      </div>

      {data.settlements.length === 0 ? (
        <EmptyState icon={CheckCircle2} title="You're all settled up" description="No outstanding balances across any of your groups." />
      ) : (
        <div className="space-y-3">
          {data.settlements.map((s, i) => (
            <Link
              key={i}
              to={`/groups/${s.group.id}/balances`}
              className="card p-4 flex items-center justify-between gap-3 hover:-translate-y-0.5 hover:shadow-soft transition"
            >
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <Avatar name={s.from.name} src={s.from.avatar} size={32} />
                  <Avatar name={s.to.name} src={s.to.avatar} size={32} />
                </div>
                <div>
                  <p className="text-sm text-gray-700 dark:text-gray-200">
                    {s.direction === "owe" ? `You owe ${s.to.name}` : `${s.from.name} owes you`}
                  </p>
                  <p className="text-xs text-gray-400">{s.group.name}</p>
                </div>
              </div>
              <p className={`font-semibold ${s.direction === "owe" ? "text-negative" : "text-positive"}`}>
                {formatCurrency(s.amount, s.group.currency)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
