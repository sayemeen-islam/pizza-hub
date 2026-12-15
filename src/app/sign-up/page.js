"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Pizza } from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { apiFetch, dashboardPath, uploadToImgBB, clearTokenCache  } from "@/lib/api";
import { Button, Card, Input, Select, Spinner } from "@/components/ui";

function validatePassword(pw) {
  if (pw.length < 6) return "Password must be at least 6 characters";
  if (!/[A-Z]/.test(pw)) return "Password needs at least one uppercase letter";
  if (!/[a-z]/.test(pw)) return "Password needs at least one lowercase letter";
  return null;
}

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "vendor" ? "vendor" : "customer";
  const [form, setForm] = useState({ name: "", email: "", password: "", role: initialRole, businessName: "" });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

const submit = async (e) => {
  e.preventDefault();
  const pwError = validatePassword(form.password);
  if (pwError) return toast.error(pwError);

  setLoading(true);

  try {
    let image;
    if (file) image = await uploadToImgBB(file);

    const { error } = await signUp.email({
      name: form.name,
      email: form.email,
      password: form.password,
      image,
      role: form.role,
      businessName: form.role === "vendor" ? form.businessName : undefined,
    });

    if (error) {
      setLoading(false);
      return toast.error(error.message || "Sign up failed");
    }

    // Clear any previously cached access token
    clearTokenCache();

    toast.success("Account created — welcome to PizzaHub!");

    try {
      const r = await apiFetch("/api/users/me");
      router.push(dashboardPath(r.data.role));
    } catch {
      router.push("/dashboard/customer");
    }

    router.refresh();
  } catch (err) {
    setLoading(false);
    toast.error(err.message || "Sign up failed");
  }
};

  return (
    <div className="mx-auto grid max-w-5xl items-stretch gap-6 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-ink text-cream lg:flex lg:flex-col lg:justify-between lg:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="relative flex items-center gap-2">
          <span className="flex h-9 w-9 -rotate-3 items-center justify-center rounded-xl bg-tomato text-white"><Pizza className="h-5 w-5" /></span>
          <span className="font-display text-xl font-black">Pizza<span className="italic text-ember">Hub</span></span>
        </div>
        <div className="relative">
          <p className="font-display text-4xl font-black leading-tight">Your kitchen,<br />on the <em className="font-light italic text-ember">board</em>.</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/75">Customers order in minutes. Vendors get three free menu slots, a dashboard, and a shot at featured placement.</p>
          <ul className="mt-5 space-y-2 text-sm text-cream/85">
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-cheese" /> Free plan — up to 3 active items</li>
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-cheese" /> Premium — unlimited items, badge, featured spots</li>
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-cheese" /> Admin accounts are issued by the platform, never self-registered</li>
          </ul>
        </div>
      </aside>
      <Card className="flex flex-col justify-center p-7 sm:p-9">
        <div className="mb-6">
          <span className="mb-3 flex h-12 w-12 -rotate-3 items-center justify-center rounded-2xl bg-tomato text-white shadow-warm"><Pizza className="h-6 w-6" /></span>
          <h1 className="font-display text-3xl font-black tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">Order as a customer, or sell as a vendor. Admin accounts are created by the platform team.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
          <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          <Input label="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 6 chars, upper + lower case" />
          <Select label="Account role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="customer">Customer — I want to order pizza</option>
            <option value="vendor">Vendor — I run a kitchen</option>
          </Select>
          {form.role === "vendor" && (
            <Input label="Business / restaurant name" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Slice & Smoke" />
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-white/80">Profile image (optional)</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-sand dark:file:bg-coal file:px-4 file:py-2 file:text-sm file:font-semibold hover:file:bg-parchment dark:hover:file:bg-ink" />
          </label>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? <><Spinner /> Creating account…</> : "Sign Up"}</Button>
        </form>
        <p className="mt-5 text-center text-sm text-ink/60 dark:text-white/60">
          Already have an account? <Link href="/sign-in" className="font-semibold text-tomato">Sign in</Link>
        </p>
      </Card>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-14 text-center text-sm">Loading…</div>}>
      <SignUpForm />
    </Suspense>
  );
}
