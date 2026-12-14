"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, Trash2 } from "lucide-react";
import { apiFetch, CATEGORIES, formatPrice } from "@/lib/api";
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Skeleton, Spinner, statusTone } from "@/components/ui";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function AdminMenuItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const load = () => {
    setLoading(true);
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (category) q.set("category", category);
    if (status) q.set("status", status);
    apiFetch(`/api/admin/menu-items?${q.toString()}`)
      .then((r) => setItems(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, status]);

  const setItemStatus = async (item, next) => {
    setBusy(item._id);
    try {
      const r = await apiFetch(`/api/admin/menu-items/${item._id}`, { method: "PATCH", body: { status: next } });
      setItems((prev) => prev.map((x) => (x._id === item._id ? r.data : x)));
      toast.success(`"${item.itemName}" is now ${next}`);
    } catch (e) { toast.error(e.message); } finally { setBusy(null); }
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/menu-items/${pendingDelete._id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x._id !== pendingDelete._id));
      toast.success(`"${pendingDelete.itemName}" deleted`);
      setPendingDelete(null);
    } catch (e) {
      toast.error(e.message || "Could not delete this item. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader title="Manage Menu Items" subtitle="Approve pendings, reject problems, or pull a published item. Only approved + available items are public." />
      <div className="grid gap-3 sm:grid-cols-3">
        <Input label="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Item name…" />
        <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="inactive">Inactive</option>
        </Select>
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !items.length ? (
        <div className="mt-5"><EmptyState title="Nothing here" message="No menu items match these filters." /></div>
      ) : (
        <div className="mt-5 space-y-3">
          {items.map((item) => (
            <Card key={item._id} className="flex flex-wrap items-center gap-4 p-4">
              {item.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.images[0]} alt="" className="h-16 w-20 rounded-xl object-cover" />
              ) : <span className="h-16 w-20 rounded-xl bg-sand" />}
              <div className="min-w-48 flex-1">
                <p className="font-semibold">{item.itemName} · {formatPrice(item.price)}</p>
                <p className="text-xs text-ink/55 dark:text-white/55">{item.businessName || item.vendorName} ({item.vendorSubscriptionPlan}) · {item.location} · {item.category}</p>
                <div className="mt-1.5 flex gap-1.5">
                  <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                  <Badge tone={item.isActive === false ? "gray" : "green"}>{item.isActive === false ? "unavailable" : "available"}</Badge>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/menu/${item._id}`}><Button variant="outline"><Eye className="h-4 w-4" /> View</Button></Link>
                {item.status === "pending" && (
                  <>
                    <Button disabled={busy === item._id} onClick={() => setItemStatus(item, "approved")}>{busy === item._id ? <Spinner /> : "Approve"}</Button>
                    <Button variant="outline" disabled={busy === item._id} onClick={() => setItemStatus(item, "rejected")} className="text-tomato">Reject</Button>
                  </>
                )}
                {item.status === "approved" && <Button variant="outline" disabled={busy === item._id} onClick={() => setItemStatus(item, "inactive")}>Deactivate</Button>}
                {(item.status === "rejected" || item.status === "inactive") && <Button disabled={busy === item._id} onClick={() => setItemStatus(item, "approved")}>Re-approve</Button>}
                <Button variant="ghost" disabled={busy === item._id} onClick={() => setPendingDelete(item)} className="text-tomato"><Trash2 className="h-4 w-4" /></Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(open) => { if (!open) setPendingDelete(null); }}
        title="Delete this menu item?"
        description={
          pendingDelete
            ? `“${pendingDelete.itemName}” will be permanently removed from the platform. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete item"
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
