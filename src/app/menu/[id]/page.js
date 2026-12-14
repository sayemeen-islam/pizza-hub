"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { MapPin, Store, Crown, ArrowLeft } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch, formatPrice } from "@/lib/api";
import { Badge, Button, Card, EmptyState, Input, Skeleton, Spinner, Textarea } from "@/components/ui";

export default function MenuItemDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [item, setItem] = useState(null);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [orderForm, setOrderForm] = useState({ deliveryDate: "", deliveryAddress: "", message: "" });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/sign-in?next=${encodeURIComponent(`/menu/${id}`)}`);
      return;
    }
    (async () => {
      try {
        const [itemRes, meRes] = await Promise.all([
          apiFetch(`/api/menu-items/${id}`),
          apiFetch("/api/users/me").catch(() => ({ data: session.user })),
        ]);
        setItem(itemRes.data);
        setMe(meRes.data);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [isPending, session, id, router]);

  const placeOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      await apiFetch("/api/orders", { method: "POST", body: { itemId: id, ...orderForm } });
      toast.success("Order placed! The vendor will review it shortly.");
      router.push("/dashboard/customer/orders");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Skeleton className="h-10 w-40" />
        <div className="mt-6 grid gap-8 md:grid-cols-2"><Skeleton className="h-96" /><Skeleton className="h-96" /></div>
      </div>
    );
  }

  if (notFound || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="This item is unavailable" message="It may have been removed, rejected, or the link is wrong. Browse approved items instead." action={<Link href="/menu"><Button>Browse Menu</Button></Link>} />
      </div>
    );
  }

  const isOwn = me && String(item.vendorId) === String(me.id || me._id);
  const canOrder = me?.role === "customer" && !isOwn;
  const images = item.images?.length ? item.images : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/menu" className="inline-flex items-center gap-1 text-sm font-semibold text-tomato"><ArrowLeft className="h-4 w-4" /> Back to menu</Link>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-sand">
            {images[activeImg] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[activeImg]} alt={item.itemName} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center font-display text-2xl text-ink/30">PizzaHub</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((src, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`h-16 w-20 overflow-hidden rounded-xl border-2 ${i === activeImg ? "border-tomato" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            <Badge>{item.category}</Badge>
            {item.vendorSubscriptionPlan === "premium" && <Badge tone="amber"><Crown className="h-3 w-3" /> Premium vendor</Badge>}
          </div>
          <h1 className="mt-3 font-display text-4xl font-black tracking-tight sm:text-5xl">{item.itemName}</h1>
          <p className="mt-3 leading-relaxed text-ink/70 dark:text-white/70">{item.description}</p>
          <div className="mt-5 space-y-2 text-sm text-ink/70 dark:text-white/70">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-tomato" /> {item.location}</p>
            <p className="flex items-center gap-2"><Store className="h-4 w-4 text-tomato" /> {item.businessName || item.vendorName || "Local vendor"}</p>
          </div>
          <span className="mt-6 inline-flex -rotate-2 items-center rounded-full bg-cheese px-5 py-2 font-display text-2xl font-black text-ink shadow-warm ring-4 ring-white dark:ring-white/10">{formatPrice(item.price)}</span>

          <Card className="mt-6 p-5">
            {canOrder ? (
              <form onSubmit={placeOrder} className="space-y-4">
                <h2 className="font-display text-lg font-bold">Place your order</h2>
                <Input label="Delivery date" type="date" required min={new Date().toISOString().slice(0, 10)} value={orderForm.deliveryDate} onChange={(e) => setOrderForm({ ...orderForm, deliveryDate: e.target.value })} />
                <Textarea label="Delivery address" required value={orderForm.deliveryAddress} onChange={(e) => setOrderForm({ ...orderForm, deliveryAddress: e.target.value })} placeholder="House, road, area…" />
                <Textarea label="Message for the kitchen (optional)" value={orderForm.message} onChange={(e) => setOrderForm({ ...orderForm, message: e.target.value })} placeholder="Extra cheese, less spicy…" />
                <Button type="submit" className="w-full" disabled={placing}>{placing ? <><Spinner /> Placing order…</> : "Order Now"}</Button>
              </form>
            ) : isOwn ? (
              <p className="text-sm text-ink/70 dark:text-white/70">This is your own menu item. Switch to a customer account to order — vendors can&apos;t order their own dishes.</p>
            ) : me?.role === "admin" ? (
              <p className="text-sm text-ink/70 dark:text-white/70">Admins review the platform but don&apos;t place customer orders.</p>
            ) : me?.role === "vendor" ? (
              <p className="text-sm text-ink/70 dark:text-white/70">Sign in with a customer account to place an order.</p>
            ) : (
              <p className="text-sm text-ink/70 dark:text-white/70">You&apos;re signed in — only customers can check out. Head to your dashboard to manage your kitchen.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
