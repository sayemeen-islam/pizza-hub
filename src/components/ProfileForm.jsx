"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, uploadToImgBB } from "@/lib/api";
import { Button, Card, Input, Spinner } from "./ui";

export default function ProfileForm({ isVendor = false }) {
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({ name: "", image: "", businessName: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/api/users/me")
      .then((r) => {
        setMe(r.data);
        setForm({ name: r.data.name || "", image: r.data.image || "", businessName: r.data.businessName || "" });
        setPreview(r.data.image || "");
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const onFile = (f) => {
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name, businessName: form.businessName };
      if (file) payload.image = await uploadToImgBB(file);
      else if (form.image) payload.image = form.image;
      const r = await apiFetch("/api/users/me", { method: "PATCH", body: payload });
      setMe(r.data);
      setFile(null);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-ink/60">Loading profile…</p>;
  if (!me) return null;

  return (
    <Card className="max-w-xl p-6">
      <form onSubmit={save} className="space-y-4">
        <div className="flex items-center gap-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Profile" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-flame text-xl font-bold text-white">{form.name?.[0]?.toUpperCase() || "U"}</span>
          )}
          <label className="cursor-pointer rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold hover:bg-ink/5 dark:border-white/20">
            Change photo
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
        </div>
        <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <Input label="Email" value={me.email} disabled />
        <Input label="Role" value={me.role} disabled />
        {isVendor && (
          <Input label="Business / restaurant name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Slice & Smoke, Dhaka" />
        )}
        {me.role === "vendor" && (
          <p className="text-sm">
            Subscription: <span className="font-semibold capitalize">{me.subscriptionPlan}</span>
            {me.subscriptionExpiresAt ? ` · expires ${new Date(me.subscriptionExpiresAt).toLocaleDateString()}` : ""}
          </p>
        )}
        <Button type="submit" disabled={saving}>{saving ? <><Spinner /> Saving…</> : "Save changes"}</Button>
      </form>
    </Card>
  );
}
