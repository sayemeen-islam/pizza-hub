"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, Spinner, statusTone } from "@/components/ui";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    apiFetch("/api/orders/vendor/my")
      .then((r) => setOrders(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const act = async (o, status) => {
    setBusy(o._id);
    try {
      const r = await apiFetch(`/api/orders/vendor/${o._id}`, { method: "PATCH", body: { status } });
      setOrders((prev) => prev.map((x) => (x._id === o._id ? r.data : x)));
      toast.success(status === "accepted" ? "Order accepted — time to bake!" : "Order rejected");
    } catch (e) { toast.error(e.message); } finally { setBusy(null); }
  };

  return (
    <div>
      <PageHeader title="Customer Orders" subtitle="Orders for your menu items. Only pending orders can be accepted or rejected." />
      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : !orders.length ? (
        <EmptyState title="No orders yet" message="When a customer orders one of your approved items, it shows up here." />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Card key={o._id} className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                {o.itemImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.itemImage} alt="" className="h-16 w-20 rounded-xl object-cover" />
                ) : <span className="h-16 w-20 rounded-xl bg-sand" />}
                <div className="min-w-48 flex-1">
                  <p className="font-semibold">{o.itemName} · {formatPrice(o.price)}</p>
                  <p className="text-xs text-ink/55 dark:text-white/55">Customer: {o.customer?.name} ({o.customer?.email})</p>
                  <p className="text-xs text-ink/55 dark:text-white/55">Delivery {formatDate(o.deliveryDate)} → {o.deliveryAddress}</p>
                  {o.message && <p className="mt-1 text-xs italic text-ink/60 dark:text-white/60">“{o.message}”</p>}
                </div>
                <Badge tone={statusTone(o.status)}>{o.status}</Badge>
                {o.status === "pending" && (
                  <div className="flex gap-2">
                    <Button disabled={busy === o._id} onClick={() => act(o, "accepted")}>{busy === o._id ? <Spinner /> : <><Check className="h-4 w-4" /> Accept</>}</Button>
                    <Button variant="outline" disabled={busy === o._id} onClick={() => act(o, "rejected")} className="text-tomato"><X className="h-4 w-4" /> Reject</Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
