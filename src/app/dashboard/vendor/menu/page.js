"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, Pencil, Trash2, PlusCircle } from "lucide-react";
import { apiFetch, formatPrice } from "@/lib/api";
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton, Spinner, statusTone } from "@/components/ui";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function VendorMenuItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    apiFetch("/api/menu-items/my")
      .then((r) => setItems(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const toggleActive = async (item) => {
    setBusy(item._id);
    try {
      const r = await apiFetch(`/api/menu-items/${item._id}`, { method: "PATCH", body: { isActive: item.isActive === false ? true : false } });
      setItems((prev) => prev.map((x) => (x._id === item._id ? r.data : x)));
      toast.success(r.data.isActive === false ? "Item hidden from public menu" : "Item available again");
    } catch (e) { toast.error(e.message); } finally { setBusy(null); }
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/menu-items/${pendingDelete._id}`, { method: "DELETE" });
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
      <PageHeader title="My Menu Items" subtitle="Only your items. New and edited items wait for admin approval before going public." action={<Link href="/dashboard/vendor/menu/add"><Button><PlusCircle className="h-4 w-4" /> Add Item</Button></Link>} />
      {loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !items.length ? (
        <EmptyState title="Your oven shelf is empty" message="Add your first pizza, side or drink. It starts as pending and goes live after admin approval." action={<Link href="/dashboard/vendor/menu/add"><Button>Add Menu Item</Button></Link>} />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item._id} className="flex flex-wrap items-center gap-4 p-4">
              {item.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.images[0]} alt="" className="h-16 w-20 rounded-xl object-cover" />
              ) : <span className="h-16 w-20 rounded-xl bg-sand" />}
              <div className="min-w-44 flex-1">
                <p className="font-semibold">{item.itemName}</p>
                <p className="text-xs text-ink/55 dark:text-white/55">{item.category} · {item.location} · {formatPrice(item.price)}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                  <Badge tone={item.isActive === false ? "gray" : "green"}>{item.isActive === false ? "Unavailable" : "Available"}</Badge>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/menu/${item._id}`}><Button variant="outline"><Eye className="h-4 w-4" /> View</Button></Link>
                <Link href={`/dashboard/vendor/menu/${item._id}/edit`}><Button variant="outline"><Pencil className="h-4 w-4" /> Edit</Button></Link>
                <Button variant="ghost" disabled={busy === item._id} onClick={() => toggleActive(item)}>
                  {busy === item._id ? <Spinner /> : item.isActive === false ? "Make available" : "Hide"}
                </Button>
                <Button variant="ghost" disabled={busy === item._id} onClick={() => setPendingDelete(item)} className="text-tomato"><Trash2 className="h-4 w-4" /> Delete</Button>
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
            ? `“${pendingDelete.itemName}” will be permanently removed from your menu and the public board. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete item"
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
