"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Eye } from "lucide-react";
import { apiFetch, formatDate, formatPrice } from "@/lib/api";
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, Spinner, statusTone } from "@/components/ui";
import OrderTimeline from "@/components/OrderTimeline";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    apiFetch("/api/orders/customer/my")
      .then((r) => setOrders(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const cancel = async (o) => {
    setBusyId(o._id);
    try {
      const r = await apiFetch(`/api/orders/customer/${o._id}/cancel`, { method: "PATCH", body: {} });
      setOrders((prev) => prev.map((x) => (x._id === o._id ? r.data : x)));
      if (selected?._id === o._id) setSelected(r.data);
      toast.success("Order cancelled");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader title="My Orders" subtitle="Only your orders. Pending orders can be cancelled; accepted ones are already in the oven queue." />
      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !orders.length ? (
        <EmptyState title="No orders yet" message="When you order, it lands here with live status from the kitchen." action={<Link href="/menu"><Button>Browse Menu</Button></Link>} />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Card key={o._id} className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                {o.itemImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.itemImage} alt="" className="h-16 w-20 rounded-xl object-cover" />
                ) : <span className="h-16 w-20 rounded-xl bg-sand" />}
                <div className="min-w-44 flex-1">
                  <p className="font-semibold">{o.itemName || o.item?.itemName}</p>
                  <p className="text-xs text-ink/55 dark:text-white/55">{o.businessName || o.item?.businessName} · {formatPrice(o.price)}</p>
                  <p className="text-xs text-ink/55 dark:text-white/55">Delivery {formatDate(o.deliveryDate)} · Requested {formatDate(o.createdAt)}</p>
                  <p className="text-xs text-ink/55 dark:text-white/55">To: {o.deliveryAddress}</p>
                </div>
                <Badge tone={statusTone(o.status)}>{o.status}</Badge>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setSelected(selected?._id === o._id ? null : o)}><Eye className="h-4 w-4" /> Details</Button>
                  {o.status === "pending" && (
                    <Button variant="ghost" disabled={busyId === o._id} onClick={() => cancel(o)} className="text-tomato">
                      {busyId === o._id ? <Spinner /> : "Cancel"}
                    </Button>
                  )}
                </div>
              </div>
              {selected?._id === o._id && (
                <div className="mt-4 grid gap-4 border-t border-ink/10 pt-4 dark:border-white/10 md:grid-cols-2">
                  <OrderTimeline order={o} />
                  <div className="text-sm">
                    <p><span className="font-semibold">Message:</span> {o.message || "—"}</p>
                    <p className="mt-1"><span className="font-semibold">Vendor:</span> {o.businessName || o.item?.businessName || "—"}</p>
                    <p className="mt-1"><span className="font-semibold">Item:</span> {o.itemName || o.item?.itemName}</p>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
