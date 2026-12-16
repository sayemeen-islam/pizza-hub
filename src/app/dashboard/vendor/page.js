"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Pizza, CheckCircle2, Clock3, ShoppingBag, Crown } from "lucide-react";
import { apiFetch, formatDate } from "@/lib/api";
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, statusTone } from "@/components/ui";
import StatCard from "@/components/StatCard";

export default function VendorOverview() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch("/api/stats/vendor"), apiFetch("/api/orders/vendor/my")])
      .then(([s, o]) => { setStats(s.data); setOrders(o.data); })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64 max-w-full" /><div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,168px),1fr))]">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}</div></div>;

  const pending = orders.filter((o) => o.status === "pending");

  return (
    <div>
      <PageHeader
        title="Vendor Overview"
        subtitle={stats?.plan === "premium" ? "Premium kitchen — unlimited active items and featured placement." : "Free plan — up to 3 active items. Upgrade any time from Subscription."}
        action={<Link href="/dashboard/vendor/menu/add"><Button>Add Menu Item</Button></Link>}
      />
      <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,168px),1fr))]">
        <StatCard label="Total menu items" value={stats?.totalItems} icon={Pizza} />
        <StatCard label="Active (live)" value={stats?.activeItems} icon={CheckCircle2} tone="text-basil" />
        <StatCard label="Pending approval" value={stats?.pendingItems} icon={Clock3} tone="text-amber-600" />
        <StatCard label="Pending orders" value={stats?.pendingOrders} icon={ShoppingBag} />
        <StatCard label="Plan" value={stats?.plan} icon={Crown} tone="text-flame" sub={stats?.plan === "premium" ? "Unlimited items" : "3 active max"} />
      </div>

      <h2 className="mt-8 font-display text-xl font-bold">Orders waiting for you</h2>
      {pending.length ? (
        <div className="mt-4 space-y-3">
          {pending.slice(0, 5).map((o) => (
            <Card key={o._id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-44 flex-1">
                <p className="font-semibold">{o.itemName} — {o.customer?.name || "Customer"}</p>
                <p className="text-xs text-ink/55 dark:text-white/55">Delivery {formatDate(o.deliveryDate)} · {o.deliveryAddress}</p>
              </div>
              <Badge tone={statusTone(o.status)}>{o.status}</Badge>
              <Link href="/dashboard/vendor/orders"><Button variant="outline">Review</Button></Link>
            </Card>
          ))}
        </div>
      ) : (
        <div className="mt-4"><EmptyState title="All caught up" message="New orders from customers will appear here the moment they are placed." /></div>
      )}
    </div>
  );
}
