import { CheckCircle2, XCircle, Ban, Clock } from "lucide-react";

/** Optional feature: order status timeline. Only shows stored states — no fabricated timestamps beyond createdAt/updatedAt. */
export default function OrderTimeline({ order }) {
  const steps = [
    { key: "pending", label: "Order placed", icon: Clock },
    { key: "accepted", label: "Accepted by vendor", icon: CheckCircle2 },
  ];
  const terminal = order.status === "rejected" ? { label: "Rejected by vendor", icon: XCircle } : order.status === "cancelled" ? { label: "Cancelled", icon: Ban } : null;
  const activeIdx = order.status === "pending" ? 0 : order.status === "accepted" ? 1 : -1;

  return (
    <div className="rounded-xl bg-ink/5 p-4 dark:bg-white/5">
      <h4 className="mb-3 text-sm font-bold">Order status timeline</h4>
      <ol className="space-y-3">
        {steps.map((s, i) => {
          const done = activeIdx >= i;
          return (
            <li key={s.key} className="flex items-center gap-3 text-sm">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full ${done ? "bg-basil text-white" : "bg-ink/10 text-ink/50 dark:bg-white/10 dark:text-white/50"}`}>
                <s.icon className="h-4 w-4" />
              </span>
              <span className={done ? "font-semibold" : "text-ink/50 dark:text-white/50"}>
                {s.label}
                {i === 0 && order.createdAt ? <span className="ml-2 text-xs font-normal opacity-70">{new Date(order.createdAt).toLocaleString()}</span> : null}
              </span>
            </li>
          );
        })}
        {terminal && (
          <li className="flex items-center gap-3 text-sm font-semibold text-tomato">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-tomato/15"><terminal.icon className="h-4 w-4" /></span>
            {terminal.label}
          </li>
        )}
      </ol>
      <p className="mt-2 text-xs text-ink/50 dark:text-white/50">Current status: <span className="font-semibold capitalize">{order.status}</span></p>
    </div>
  );
}
