"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutDashboard, Pizza, PlusCircle, ShoppingBag, Crown, Settings, Users, ListOrdered, CreditCard, UserRound } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { Badge } from "./ui";

const NAVS = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: Settings },
  ],
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/vendor/menu", label: "My Menu Items", icon: Pizza },
    { href: "/dashboard/vendor/menu/add", label: "Add Menu Item", icon: PlusCircle },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ShoppingBag },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Crown },
    { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/menu", label: "Manage Menu Items", icon: ListOrdered },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};

export default function DashboardLayout({ role, children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = session?.user;
  const isActive = (item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-white/15 px-5 py-4">
        {user?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-flame font-bold text-white">{user?.name?.[0]?.toUpperCase() || "U"}</span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{user?.name || "User"}</p>
          <p className="truncate text-xs text-cream/60">{user?.email}</p>
          <Badge>{role}</Badge>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAVS[role].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive(item) ? "bg-tomato text-white shadow-warm" : "text-cream/85 hover:bg-white/10 hover:text-white"
            }`}
          >
            <item.icon className="h-4.5 w-4.5 shrink-0" /> {item.label}
          </Link>
        ))}
      </nav>
      <p className="px-5 py-4 text-xs text-cream/45">
        <UserRound className="mr-1 inline h-3.5 w-3.5" /> Signed in as {role}
      </p>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-7xl gap-0 px-0 sm:px-4 lg:gap-6 lg:px-6">
      <aside className="sticky top-24 hidden max-h-[calc(100vh-7.5rem)] w-64 shrink-0 overflow-hidden rounded-3xl bg-ink text-cream shadow-warm xl:block">
        {sidebar}
      </aside>
      <div className="w-full min-w-0 flex-1 px-4 py-6 sm:px-2 lg:py-8">
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="mb-4 flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold xl:hidden dark:border-white/20"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />} Dashboard menu
        </button>
        {mobileOpen && (
          <div className="mb-4 overflow-hidden rounded-3xl bg-ink text-cream shadow-warm xl:hidden">
            {sidebar}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
