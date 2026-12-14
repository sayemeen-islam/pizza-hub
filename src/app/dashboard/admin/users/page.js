"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, formatDate } from "@/lib/api";
import { Badge, Card, EmptyState, Input, PageHeader, Select, Skeleton } from "@/components/ui";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      const q = new URLSearchParams();
      if (search) q.set("search", search);
      if (role) q.set("role", role);
      apiFetch(`/api/admin/users?${q.toString()}`)
        .then((r) => setUsers(r.data))
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [search, role]);

  return (
    <div>
      <PageHeader title="Manage Users" subtitle="Search by name or email, filter by role. Sensitive auth data is never shown." />
      <div className="grid max-w-xl gap-3 sm:grid-cols-2">
        <Input label="Search users" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or email…" />
        <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="customer">Customer</option>
          <option value="vendor">Vendor</option>
          <option value="admin">Admin</option>
        </Select>
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !users.length ? (
        <div className="mt-5"><EmptyState title="No users found" message="Try a different search or role filter." /></div>
      ) : (
        <Card className="mt-5 overflow-x-auto">
          <table className="w-full min-w-160 text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/50 dark:border-white/10 dark:text-white/50">
                <th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Plan</th><th className="px-4 py-3">Business</th><th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-ink/5 dark:border-white/5">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-3">
                      {u.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={u.image} alt="" className="h-9 w-9 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-flame text-sm font-bold text-white">{u.name?.[0]?.toUpperCase() || "U"}</span>
                      )}
                      <span><span className="block font-semibold">{u.name}</span><span className="block text-xs text-ink/55 dark:text-white/55">{u.email}</span></span>
                    </span>
                  </td>
                  <td className="px-4 py-3"><Badge>{u.role}</Badge></td>
                  <td className="px-4 py-3"><Badge tone={u.subscriptionPlan === "premium" ? "amber" : "gray"}>{u.subscriptionPlan}</Badge></td>
                  <td className="px-4 py-3">{u.businessName || "—"}</td>
                  <td className="px-4 py-3 text-ink/60 dark:text-white/60">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
