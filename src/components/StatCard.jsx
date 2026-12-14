import { Card } from "./ui";

export default function StatCard({ label, value, sub, icon: Icon, tone = "text-tomato" }) {
  return (
    <Card className="border-t-4 border-t-flame p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink/55 dark:text-white/55">{label}</p>
          <p className="mt-1 font-display text-4xl font-black tracking-tight">{value ?? "—"}</p>
          {sub && <p className="mt-1 text-xs text-ink/50 dark:text-white/50">{sub}</p>}
        </div>
        {Icon && (
          <span className={`-rotate-3 rounded-xl bg-parchment p-2.5 dark:bg-white/10 ${tone}`}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
    </Card>
  );
}
