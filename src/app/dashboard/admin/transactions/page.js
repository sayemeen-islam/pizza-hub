"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import { Badge, Card, EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function AdminTransactionsPage() {
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/admin/transactions")
      .then((r) => setTxs(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Transactions" subtitle="Premium subscription payments recorded after server-side Stripe verification. Read-only — failed payments are never marked successful here." />
      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !txs.length ? (
        <EmptyState title="No transactions yet" message="When a vendor upgrades to Premium, the verified payment is recorded here." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-160 text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/50 dark:border-white/10 dark:text-white/50">
                <th className="px-4 py-3">Vendor</th><th className="px-4 py-3">Plan</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Stripe Session</th><th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {txs.map((t) => (
                <tr key={t._id} className="border-b border-ink/5 dark:border-white/5">
                  <td className="px-4 py-3">
                    <span className="font-semibold">{t.vendor?.name || t.vendorId}</span>
                    <span className="block text-xs text-ink/55 dark:text-white/55">{t.vendor?.email}</span>
                  </td>
                  <td className="px-4 py-3"><Badge tone="amber">{t.plan}</Badge></td>
                  <td className="px-4 py-3">{formatPrice(t.amount)} {t.currency}</td>
                  <td className="px-4 py-3"><Badge tone={t.status === "succeeded" ? "green" : "gray"}>{t.status}</Badge></td>
                  <td className="max-w-44 truncate px-4 py-3 text-xs text-ink/55 dark:text-white/55" title={t.stripeSessionId}>{t.stripeSessionId}</td>
                  <td className="px-4 py-3 text-ink/60 dark:text-white/60">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
