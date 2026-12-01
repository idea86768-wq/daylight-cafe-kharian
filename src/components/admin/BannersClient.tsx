"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type AdminBannerRow = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  active: boolean;
  sortOrder: number;
};

type Form = {
  title: string;
  subtitle: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  sortOrder: string;
};

const EMPTY: Form = {
  title: "",
  subtitle: "",
  image: "/food/pizza.jpg",
  buttonText: "Order Now",
  buttonLink: "#menu",
  sortOrder: "0",
};

export default function BannersClient({
  banners,
  demo,
}: {
  banners: AdminBannerRow[];
  demo: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminBannerRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const openNew = () => {
    setEditing("new");
    setForm({ ...EMPTY, sortOrder: String(banners.length) });
    setError("");
  };

  const openEdit = (banner: AdminBannerRow) => {
    setEditing(banner);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle,
      image: banner.image,
      buttonText: banner.buttonText,
      buttonLink: banner.buttonLink,
      sortOrder: String(banner.sortOrder),
    });
    setError("");
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      if (demo) throw new Error("Connect Supabase in Settings → project secrets to manage banners.");
      const isNew = editing === "new";
      const url = isNew ? "/api/admin/banners" : `/api/admin/banners/${(editing as AdminBannerRow).id}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, sortOrder: Number(form.sortOrder) || 0 }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Could not save");
      setEditing(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (banner: AdminBannerRow) => {
    if (demo) return;
    await fetch(`/api/admin/banners/${banner.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !banner.active }),
    });
    router.refresh();
  };

  const remove = async (banner: AdminBannerRow) => {
    if (demo) return;
    if (!window.confirm(`Delete banner “${banner.title}”?`)) return;
    await fetch(`/api/admin/banners/${banner.id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold text-forest">Banners</h1>
        <button type="button" onClick={openNew} className="btn3d px-3 py-2 text-xs">
          + Add banner
        </button>
      </div>

      {demo && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
          Demo mode — banners are read-only until Supabase is connected.
        </p>
      )}

      <p className="text-xs font-semibold text-ink/45">
        These are the hero slides at the top of the storefront, shown in sort order.
      </p>

      <div className="space-y-2">
        {banners.map((banner) => (
          <div key={banner.id} className="card3d flex gap-3 p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banner.image || "/food/pizza.jpg"}
              alt=""
              className="h-16 w-24 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-extrabold text-forest">{banner.title}</p>
              <p className="truncate text-[0.65rem] font-semibold text-ink/45">{banner.subtitle || "No subtitle"}</p>
              <p className="text-[0.62rem] font-bold text-gold">
                {banner.buttonText} → {banner.buttonLink} · sort {banner.sortOrder}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => toggle(banner)}
                  className={`rounded-full px-2 py-0.5 text-[0.6rem] font-extrabold ${
                    banner.active ? "bg-green-100 text-green-700" : "bg-cream text-ink/40 ring-1 ring-sand"
                  }`}
                >
                  {banner.active ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(banner)}
                  className="rounded-full bg-cream px-2 py-0.5 text-[0.6rem] font-extrabold text-forest ring-1 ring-sand"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(banner)}
                  className="rounded-full bg-red-50 px-2 py-0.5 text-[0.6rem] font-extrabold text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {banners.length === 0 && (
          <p className="card3d p-6 text-center text-sm font-semibold text-ink/45">No banners yet.</p>
        )}
      </div>

      {editing && (
        <>
          <div className="fixed inset-0 z-40 bg-forest-dark/45" onClick={() => setEditing(null)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-cream p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-forest">
                {editing === "new" ? "New banner" : "Edit banner"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close"
                className="grid h-9 w-9 place-items-center rounded-full bg-white font-bold text-ink/50"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              <label className="block">
                <span className="label">Title</span>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input"
                  placeholder="CRISPY. CHEESY. IRRESISTIBLE."
                />
              </label>
              <label className="block">
                <span className="label">Subtitle</span>
                <textarea
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  rows={2}
                  className="input resize-none"
                />
              </label>
              <label className="block">
                <span className="label">Image URL</span>
                <input
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="input"
                  placeholder="/food/pizza.jpg or https://…"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="label">Button text</span>
                  <input
                    value={form.buttonText}
                    onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
                    className="input"
                  />
                </label>
                <label className="block">
                  <span className="label">Sort order</span>
                  <input
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    className="input"
                  />
                </label>
              </div>
              <label className="block">
                <span className="label">Button link</span>
                <input
                  value={form.buttonLink}
                  onChange={(e) => setForm({ ...form, buttonLink: e.target.value })}
                  className="input font-mono text-xs"
                  placeholder="#menu or #offers"
                />
              </label>
              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
                  {error}
                </p>
              )}
              <button type="button" onClick={save} disabled={busy} className="btn3d w-full py-2.5 text-sm">
                {busy ? "Saving…" : "Save banner"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
