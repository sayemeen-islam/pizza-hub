"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import MenuItemForm from "@/components/MenuItemForm";
import { PageHeader, Skeleton } from "@/components/ui";

export default function EditMenuItemPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/api/menu-items/${id}`)
      .then((r) => setItem(r.data))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div>
      <PageHeader title="Edit Menu Item" subtitle="Editing a live (approved) item sends it back to pending for re-approval." />
      {loading ? <Skeleton className="h-96 max-w-2xl" /> : item ? <MenuItemForm item={item} /> : <p className="text-sm">Item not found.</p>}
    </div>
  );
}
