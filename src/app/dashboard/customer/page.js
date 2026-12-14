"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ShoppingBag, Clock3, CheckCircle2, XCircle } from "lucide-react";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, statusTone } from "@/components/ui";
import StatCard from "@/components/StatCard";

export default function CustomerOverview() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch("/api/stats/customer"), apiFetch("/api/orders/customer/my")])
      .then(([s, o]) => { setStats(s.data); setOrders(o.data); })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div></div>;

  return (
    <div>
      <PageHeader title="Customer Overview" subtitle="Your ordering at a glance." action={<Link href="/menu"><Button>Order more pizza</Button></Link>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total orders" value={stats?.totalOrders} icon={ShoppingBag} />
        <StatCard label="Pending" value={stats?.pending} icon={Clock3} tone="text-amber-600" />
        <StatCard label="Accepted" value={stats?.accepted} icon={CheckCircle2} tone="text-basil" />
        <StatCard label="Rejected / Cancelled" value={`${stats?.rejected ?? 0} / ${stats?.cancelled ?? 0}`} icon={XCircle} tone="text-tomato" />
      </div>

      <h2 className="mt-8 font-display text-xl font-bold">Recent orders</h2>
      {orders.length ? (
        <div className="mt-4 space-y-3">
          {orders.slice(0, 5).map((o) => (
            <Card key={o._id} className="flex flex-wrap items-center gap-4 p-4">
              {o.itemImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.itemImage} alt="" className="h-14 w-16 rounded-xl object-cover" />
              ) : <span className="h-14 w-16 rounded-xl bg-sand" />}
              <div className="min-w-40 flex-1">
                <p className="font-semibold">{o.itemName || o.item?.itemName || "Pizza item"}</p>
                <p className="text-xs text-ink/55 dark:text-white/55">{o.businessName} · Delivery {formatDate(o.deliveryDate)} · {formatPrice(o.price)}</p>
              </div>
              <Badge tone={statusTone(o.status)}>{o.status}</Badge>
            </Card>
          ))}
        </div>
      ) : (
        <div className="mt-4"><EmptyState title="No orders yet" message="Your recent orders will show up here once you order from the menu." action={<Link href="/menu"><Button>Browse Menu</Button></Link>} /></div>
      )}
    </div>
  );
}
