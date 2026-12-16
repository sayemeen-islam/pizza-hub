"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Pizza } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { apiFetch, dashboardPath, clearTokenCache } from "@/lib/api";
import { Button, Card, Input, Spinner } from "@/components/ui";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.4 14.4A7.2 7.2 0 0 1 5 12c0-.8.1-1.6.4-2.4V6.5H1.4a12 12 0 0 0 0 11z" />
      <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.4 6.5l4 3.1C6.3 6.8 8.9 4.7 12 4.7z" />
    </svg>
  );
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const afterLogin = async () => {
    try {
      const r = await apiFetch("/api/users/me");
      router.push(next || dashboardPath(r.data.role));
    } catch {
      router.push(next || "/");
    }
    router.refresh();
  };

const submit = async (e) => {
  e.preventDefault();
  setLoading(true);

  const { error } = await signIn.email({
    email: form.email,
    password: form.password,
  });

  setLoading(false);

  if (error) return toast.error(error.message || "Invalid email or password");

  // Clear the previous user's cached token
  clearTokenCache();

  toast.success("Welcome back!");
  await afterLogin();
};

  const google = async () => {
    await signIn.social({ provider: "google", callbackURL: next || "/" });
  };

  return (
    <div className="mx-auto grid max-w-5xl items-stretch gap-6 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-ink text-cream lg:flex lg:flex-col lg:justify-between lg:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=80" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="relative flex items-center gap-2">
          <span className="flex h-9 w-9 -rotate-3 items-center justify-center rounded-xl bg-tomato text-white"><Pizza className="h-5 w-5" /></span>
          <span className="font-display text-xl font-black">Pizza<span className="italic text-ember">Hub</span></span>
        </div>
        <div className="relative">
          <p className="font-display text-4xl font-black leading-tight">Good pizza<br />takes a <em className="font-light italic text-ember">sign-in</em>.</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/75">Customers track their pies. Vendors run their ovens. Admins keep the board honest. One door for all three.</p>
        </div>
      </aside>
      <Card className="flex flex-col justify-center p-7 sm:p-9">
        <div className="mb-6">
          <span className="mb-3 flex h-12 w-12 -rotate-3 items-center justify-center rounded-2xl bg-tomato text-white shadow-warm"><Pizza className="h-6 w-6" /></span>
          <h1 className="font-display text-3xl font-black tracking-tight">Welcome back</h1>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">Sign in to order, cook, or manage PizzaHub.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          <Input label="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" />
          <Button type="submit" className="w-full" disabled={loading}>{loading ? <><Spinner /> Signing in…</> : "Sign In"}</Button>
        </form>
        <div className="my-4 flex items-center gap-3 text-xs text-ink/40 dark:text-white/45"><span className="h-px flex-1 bg-ink/10 dark:bg-white/15" /> or <span className="h-px flex-1 bg-ink/10 dark:bg-white/15" /></div>
        <Button variant="outline" className="w-full" onClick={google}><GoogleIcon /> Continue with Google</Button>
        <p className="mt-5 text-center text-sm text-ink/60 dark:text-white/60">
          New to PizzaHub? <Link href="/sign-up" className="font-semibold text-tomato">Create an account</Link>
        </p>
      </Card>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-14 text-center text-sm">Loading…</div>}>
      <SignInForm />
    </Suspense>
  );
}
