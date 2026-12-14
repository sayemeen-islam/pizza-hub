"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Crown, Check, Loader2 } from "lucide-react";
import { apiFetch, formatDate } from "@/lib/api";
import { Badge, Button, Card, PageHeader, Skeleton, Spinner } from "@/components/ui";

function SubscriptionContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const verifiedRef = useRef(false);

  const loadMe = () =>
    apiFetch("/api/users/me")
      .then((r) => setMe(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));

  useEffect(() => { loadMe(); }, []);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    const status = searchParams.get("status");
    if (status === "cancelled") toast.error("Payment cancelled — Premium was not activated.");
    if (sessionId && !verifiedRef.current) {
      verifiedRef.current = true;
      setVerifying(true);
      apiFetch("/api/stripe/verify-success", { method: "POST", body: { sessionId } })
        .then((r) => {
          setMe(r.data);
          toast.success("Premium activated! Welcome aboard.");
        })
        .catch((e) => toast.error(e.message || "Could not verify payment yet — please wait a moment and refresh."))
        .finally(() => {
          setVerifying(false);
          loadMe();
          router.replace("/dashboard/vendor/subscription");
        });
    }
  }, [searchParams, router]);

  const upgrade = async () => {
    setCheckingOut(true);
    try {
      const r = await apiFetch("/api/stripe/create-checkout-session", { method: "POST", body: {} });
      if (r.url) window.location.href = r.url;
      else toast.error("No checkout URL returned");
    } catch (e) {
      toast.error(e.message);
      setCheckingOut(false);
    }
  };

  const isPremium = me?.subscriptionPlan === "premium" && (!me.subscriptionExpiresAt || new Date(me.subscriptionExpiresAt) > new Date());

  if (loading) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-64" /></div>;

  return (
    <div>
      <PageHeader title="Subscription" subtitle="Free gets you started. Premium removes the 3-item ceiling and puts your pies up front." />
      {verifying && (
        <Card className="mb-5 flex items-center gap-3 border-basil/40 p-4">
          <Loader2 className="h-5 w-5 animate-spin text-basil" />
          <p className="text-sm font-medium">Verifying your payment with Stripe… Premium activates only after the server confirms it.</p>
        </Card>
      )}

      <div className="grid max-w-3xl gap-5 md:grid-cols-2">
        <Card className={`p-6 ${!isPremium ? "ring-2 ring-flame" : ""}`}>
          <h2 className="font-display text-xl font-extrabold">Free Plan</h2>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">Current: <span className="font-semibold capitalize">{me?.subscriptionPlan}</span></p>
          <ul className="mt-4 space-y-2 text-sm">
            {["Maximum 3 active menu items", "Basic Vendor Dashboard", "Order management (accept / reject)"].map((f) => (
              <li key={f} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-basil" /> {f}</li>
            ))}
          </ul>
          {!isPremium && <Badge tone="amber" className="mt-4">You are on this plan</Badge>}
        </Card>

        <Card className={`relative p-6 ${isPremium ? "ring-2 ring-basil" : ""}`}>
          <Crown className="absolute right-5 top-5 h-6 w-6 text-ember" />
          <h2 className="font-display text-xl font-extrabold">Premium Plan</h2>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">
            {isPremium ? `Active until ${formatDate(me.subscriptionExpiresAt) || "no expiry date set"}` : "One Stripe checkout, unlimited room to grow."}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {["Unlimited active menu items", "Premium vendor badge on your items", "Featured placement on the homepage", "All Free plan features"].map((f) => (
              <li key={f} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-basil" /> {f}</li>
            ))}
          </ul>
          {isPremium ? (
            <Badge tone="green" className="mt-4">Premium active</Badge>
          ) : (
            <Button className="mt-5 w-full" onClick={upgrade} disabled={checkingOut || verifying}>
              {checkingOut ? <><Spinner /> Redirecting to Stripe…</> : "Upgrade to Premium"}
            </Button>
          )}
        </Card>
      </div>
      <p className="mt-4 max-w-3xl text-xs text-ink/50 dark:text-white/50">
        Payment is handled by Stripe Checkout on the server. Premium flips only after the backend verifies the Checkout Session — cancelling at Stripe never activates it.
      </p>
    </div>
  );
}

export default function VendorSubscriptionPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 max-w-3xl" />}>
      <SubscriptionContent />
    </Suspense>
  );
}
