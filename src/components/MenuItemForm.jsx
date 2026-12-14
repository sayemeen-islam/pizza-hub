"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, X } from "lucide-react";
import { apiFetch, CATEGORIES, uploadToImgBB } from "@/lib/api";
import { Button, Card, Input, Select, Spinner, Textarea } from "./ui";

export default function MenuItemForm({ item = null }) {
  const router = useRouter();
  const isEdit = Boolean(item);
  const [form, setForm] = useState({
    itemName: item?.itemName || "",
    category: item?.category || CATEGORIES[0],
    description: item?.description || "",
    price: item?.price ?? "",
    location: item?.location || "",
  });
  const [images, setImages] = useState(item?.images || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const onFiles = async (files) => {
    const list = [...files];
    if (!list.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const f of list) urls.push(await uploadToImgBB(f));
      setImages((prev) => [...prev, ...urls]);
      toast.success(`${urls.length} image${urls.length > 1 ? "s" : ""} uploaded`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!images.length) return toast.error("Please add at least one image");
    if (!(Number(form.price) > 0)) return toast.error("Enter a valid price");
    setSaving(true);
    try {
      const body = { ...form, price: Number(form.price), images };
      if (isEdit) {
        await apiFetch(`/api/menu-items/${item._id}`, { method: "PATCH", body });
        toast.success("Menu item updated — it will need approval again if it was live");
      } else {
        await apiFetch("/api/menu-items", { method: "POST", body });
        toast.success("Menu item submitted for approval");
      }
      router.push("/dashboard/vendor/menu");
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-2xl p-6">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Item name" required value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} placeholder="Wood-fired Margherita" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Input label="Price ($)" type="number" min="0" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="12.99" />
        </div>
        <Textarea label="Description" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="San Marzano tomato, fior di latte, basil, blistered crust…" />
        <Input label="Location (area / city)" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Dhanmondi, Dhaka" />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-white/80">Item images (required) — uploaded via ImgBB</span>
          <div className="flex flex-wrap gap-3">
            {images.map((src, i) => (
              <div key={i} className="group relative h-24 w-32 overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button type="button" aria-label="Remove image" onClick={() => setImages(images.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <label className="flex h-24 w-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-ink/20 text-xs font-medium text-ink/60 hover:border-flame hover:text-flame dark:border-white/20 dark:text-white/60">
              {uploading ? <><Spinner /> Uploading…</> : <><ImagePlus className="h-5 w-5" /> Add image(s)</>}
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files || [])} disabled={uploading} />
            </label>
          </div>
          {!images.length && <p className="mt-1 text-xs text-tomato">A menu item cannot be saved without an image.</p>}
        </div>

        <p className="text-xs text-ink/50 dark:text-white/50">New items start as <strong>pending</strong>. An admin approves them before they appear publicly{isEdit ? "; editing a live item sends it back for re-approval" : ""}.</p>
        <Button type="submit" disabled={saving || uploading}>{saving ? <><Spinner /> Saving…</> : isEdit ? "Save changes" : "Submit for approval"}</Button>
      </form>
    </Card>
  );
}
