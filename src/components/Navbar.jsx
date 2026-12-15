"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pizza, Menu, X, Moon, Sun, ChevronDown, LayoutDashboard, Settings, LogOut } from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { apiFetch, dashboardPath } from "@/lib/api";
import { useTheme } from "./theme";
import { Badge } from "./ui";

export default function Navbar() {
  const { data: session } = useSession();
  const { theme, toggle } = useTheme();
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);

useEffect(() => {
  if (!session?.user?.id) return;

  let cancelled = false;

  apiFetch("/api/users/me")
    .then((r) => {
      if (!cancelled) {
        setMe({
          userId: session.user.id,
          data: r.data,
        });
      }
    })
    .catch(() => {
      // Fall back to session.user
    });

  return () => {
    cancelled = true;
  };
}, [session?.user?.id]);

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  };

const user =
  session?.user
    ? me?.userId === session.user.id
      ? me.data
      : session.user
    : null;
  const dash = user ? dashboardPath(user.role) : "/sign-in";

  return (
    <header className="sticky top-0 z-50 bg-cream/95 shadow-[0_1px_0_rgb(36_22_17/0.08)] backdrop-blur dark:bg-coal/95 dark:shadow-[0_1px_0_rgb(255_255_255/0.08)]">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 -rotate-3 items-center justify-center rounded-xl bg-tomato text-white shadow-warm">
            <Pizza className="h-5 w-5" />
          </span>
          <span className="font-display text-[22px] font-black tracking-tight">
            Pizza<span className="italic text-tomato">Hub</span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/" className="hover:text-tomato">Home</Link>
          <Link href="/menu" className="hover:text-tomato">Browse Menu</Link>
          {user && <Link href={dash} className="hover:text-tomato">Dashboard</Link>}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={toggle} aria-label="Toggle theme" className="rounded-full p-2 hover:bg-ink/5 dark:hover:bg-white/10">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {!user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/sign-in" className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-ink/5 dark:hover:bg-white/10">Sign In</Link>
              <Link href="/sign-up" className="rounded-full bg-tomato px-4 py-2 text-sm font-semibold text-white hover:bg-tomato-dark">Sign Up</Link>
            </div>
          ) : (
            <div className="relative">
              <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full p-1 hover:bg-ink/5 dark:hover:bg-white/10">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-flame text-sm font-bold text-white">{user.name?.[0]?.toUpperCase() || "U"}</span>
                )}
                <span className="hidden max-w-28 truncate text-sm font-medium sm:block">{user.name}</span>
                <ChevronDown className="h-4 w-4 opacity-60" />
              </button>
              {open && (
                <div className="absolute right-0 top-12 w-60 rounded-2xl border border-ink/10 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-coal">
                  <div className="flex items-center gap-3 px-3 py-2">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-flame font-bold text-white">{user.name?.[0]?.toUpperCase() || "U"}</span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <Badge>{user.role}{user.subscriptionPlan === "premium" ? " · premium" : ""}</Badge>
                    </div>
                  </div>
                  <Link href={dash} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/10">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  {user.role !== "admin" && (
                    <Link href={`${dash}/profile`} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/10">
                      <Settings className="h-4 w-4" /> Profile Settings
                    </Link>
                  )}
                  <button onClick={handleSignOut} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-tomato hover:bg-tomato/10">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <button onClick={() => setMobile((m) => !m)} className="rounded-full p-2 hover:bg-ink/5 dark:hover:bg-white/10 md:hidden" aria-label="Menu">
            {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>
      <div className="checker-strip" aria-hidden="true" />

      {mobile && (
        <div className="border-t border-ink/10 px-4 py-3 dark:border-white/10 md:hidden">
          <div className="flex flex-col gap-1 text-sm font-medium">
            <Link href="/" onClick={() => setMobile(false)} className="rounded-lg px-3 py-2 hover:bg-ink/5 dark:hover:bg-white/10">Home</Link>
            <Link href="/menu" onClick={() => setMobile(false)} className="rounded-lg px-3 py-2 hover:bg-ink/5 dark:hover:bg-white/10">Browse Menu</Link>
            {user ? (
              <>
                <Link href={dash} onClick={() => setMobile(false)} className="rounded-lg px-3 py-2 hover:bg-ink/5 dark:hover:bg-white/10">Dashboard</Link>
                {user.role !== "admin" && (
                  <Link href={`${dash}/profile`} onClick={() => setMobile(false)} className="rounded-lg px-3 py-2 hover:bg-ink/5 dark:hover:bg-white/10">Profile Settings</Link>
                )}
                <button onClick={handleSignOut} className="rounded-lg px-3 py-2 text-left text-tomato">Logout</button>
              </>
            ) : (
              <>
                <Link href="/sign-in" onClick={() => setMobile(false)} className="rounded-lg px-3 py-2 hover:bg-ink/5 dark:hover:bg-white/10">Sign In</Link>
                <Link href="/sign-up" onClick={() => setMobile(false)} className="rounded-lg px-3 py-2 hover:bg-ink/5 dark:hover:bg-white/10">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
