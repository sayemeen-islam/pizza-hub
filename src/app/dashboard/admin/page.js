"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Users, Store, Pizza, Clock3, CreditCard, ShoppingBag } from "lucide-react";
import { apiFetch, formatPrice } from "@/lib/api";
import { Button, Card, PageHeader, Skeleton } from "@/components/ui";
import StatCard from "@/components/StatCard";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/stats/admin")
      .then((r) => setStats(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const maxCat = useMemo(() => Math.max(1, ...Object.values(stats?.itemsByCategory || {})), [stats]);

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div></div>;

  return (
    <div>
      <PageHeader title="Admin Overview" subtitle="Platform numbers, straight from MongoDB." action={<Link href="/dashboard/admin/menu"><Button>Review pending items</Button></Link>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Registered users" value={stats?.totalUsers} icon={Users} />
        <StatCard label="Vendors" value={stats?.totalVendors} icon={Store} tone="text-flame" sub={`${stats?.totalCustomers ?? 0} customers · ${stats?.totalAdmins ?? 0} admins`} />
        <StatCard label="Menu items" value={stats?.totalItems} icon={Pizza} sub={`${stats?.approvedItems ?? 0} approved`} />
        <StatCard label="Pending items" value={stats?.pendingItems} icon={Clock3} tone="text-amber-600" sub="Waiting for your review" />
        <StatCard label="Orders" value={stats?.totalOrders} icon={ShoppingBag} />
        <StatCard label="Transactions" value={stats?.totalTransactions} icon={CreditCard} sub={`Revenue ${formatPrice(stats?.totalRevenue || 0)}`} />
      </div>

      <Card className="mt-6 max-w-2xl p-6">
        <h2 className="font-display text-lg font-bold">Menu items by category</h2>
        <div className="mt-4 space-y-3">
          {Object.entries(stats?.itemsByCategory || {}).length ? (
            Object.entries(stats.itemsByCategory).map(([cat, n]) => (
              <div key={cat}>
                <div className="mb-1 flex justify-between text-sm"><span>{cat}</span><span className="text-ink/50 dark:text-white/50">{n}</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
                  <div className="h-full rounded-full bg-tomato" style={{ width: `${(n / maxCat) * 100}%` }} />
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-ink/50 dark:text-white/50">No menu items yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
