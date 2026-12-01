"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { rs } from "@/lib/format";

export type AdminProduct = {
  id: string;
  name: string;
  categoryId: string | null;
  description: string;
  image: string;
  price: number;
  oldPrice: number | null;
  badge: string;
  rating: number;
  active: boolean;
  outOfStock: boolean;
  sizes: { name: string; price: number }[];
  addons: { name: string; price: number }[];
};

export type AdminCategory = { id: string; name: string };

type Form = {
  name: string;
  categoryId: string;
  description: string;
  image: string;
  price: string;
  oldPrice: string;
  badge: string;
  rating: string;
  sizesText: string;
  addonsText: string;
};

const EMPTY: Form = {
  name: "",
  categoryId: "",
  description: "",
  image: "/food/pizza.jpg",
  price: "0",
  oldPrice: "",
  badge: "",
  rating: "4.8",
  sizesText: "",
  addonsText: "",
};

export default function ProductsClient({
  products,
  categories,
  demo,
}: {
  products: AdminProduct[];
  categories: AdminCategory[];
  demo: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.ok || !data.url) throw new Error(data.error ?? "Upload failed");
      setForm((f) => ({ ...f, image: data.url! }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const visible = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())),
    [products, query],
  );

  const openNew = () => {
    setEditing("new");
    setForm({ ...EMPTY, categoryId: categories[0]?.id ?? "" });
    setError("");
  };

  const openEdit = (product: AdminProduct) => {
    setEditing(product);
    setForm({
      name: product.name,
      categoryId: product.categoryId ?? "",
      description: product.description,
      image: product.image,
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : "",
      badge: product.badge,
      rating: String(product.rating),
      sizesText: product.sizes.map((s) => `${s.name}: ${s.price}`).join("\n"),
      addonsText: product.addons.map((a) => `${a.name}: ${a.price}`).join("\n"),
    });
    setError("");
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      if (demo) throw new Error("Connect Supabase in Settings → project secrets to manage products.");
      const isNew = editing === "new";
      const url = isNew
        ? "/api/admin/products"
        : `/api/admin/products/${(editing as AdminProduct).id}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          categoryId: form.categoryId,
          description: form.description,
          image: form.image,
          price: Number(form.price),
          oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
          badge: form.badge,
          rating: Number(form.rating),
          sizesText: form.sizesText,
          addonsText: form.addonsText,
        }),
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

  const toggle = async (product: AdminProduct, field: "active" | "outOfStock") => {
    if (demo) return;
    await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: field === "active" ? !product.active : !product.outOfStock }),
    });
    router.refresh();
  };

  const remove = async (product: AdminProduct) => {
    if (demo) return;
    if (!window.confirm(`Delete ${product.name}?`)) return;
    await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold text-forest">Products</h1>
        <button type="button" onClick={openNew} className="btn3d px-3 py-2 text-xs">
          + Add new
        </button>
      </div>

      {demo && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
          Demo mode — products are read-only until Supabase is connected.
        </p>
      )}

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products…"
        className="input"
        aria-label="Search products"
      />

      <div className="space-y-2">
        {visible.map((product) => (
          <div key={product.id} className="card3d flex gap-3 p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.image || "/food/pizza.jpg"} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-extrabold text-forest">{product.name}</p>
              <p className="text-[0.65rem] font-bold text-ink/45">
                {rs(product.price)} · ★ {product.rating} {product.badge ? `· ${product.badge}` : ""}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                <Toggle on={product.active} label="Enabled" onClick={() => toggle(product, "active")} />
                <Toggle on={product.outOfStock} label="Sold out" tone="red" onClick={() => toggle(product, "outOfStock")} />
                <button type="button" onClick={() => openEdit(product)} className="rounded-full bg-cream px-2 py-0.5 text-[0.6rem] font-extrabold text-forest ring-1 ring-sand">
                  Edit
                </button>
                <button type="button" onClick={() => remove(product)} className="rounded-full bg-red-50 px-2 py-0.5 text-[0.6rem] font-extrabold text-red-600">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="card3d p-6 text-center text-sm font-semibold text-ink/45">No products found.</p>
        )}
      </div>

      {editing && (
        <>
          <div className="fixed inset-0 z-40 bg-forest-dark/45" onClick={() => setEditing(null)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-cream p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-forest">
                {editing === "new" ? "New product" : `Edit ${editing.name}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-white font-bold text-ink/50">
                ✕
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              <label className="block">
                <span className="label">Name</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
              </label>
              <label className="block">
                <span className="label">Category</span>
                <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="input">
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="label">Description</span>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="input resize-none" />
              </label>
              <label className="block">
                <span className="label">Image URL (or upload one in Storage)</span>
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input" placeholder="/food/pizza.jpg or https://…" />
              </label>
              <label className="block">
                <span className="label">Upload image</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void uploadImage(file);
                    e.target.value = "";
                  }}
                  className="input"
                />
                {uploading && <p className="mt-1 text-[0.65rem] font-bold text-forest/60">Uploading…</p>}
                {form.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.image} alt="" className="mt-2 h-24 w-24 rounded-xl object-cover ring-1 ring-sand" />
                )}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="label">Price (Rs)</span>
                  <input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input" />
                </label>
                <label className="block">
                  <span className="label">Old price</span>
                  <input type="number" min={0} value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} className="input" />
                </label>
                <label className="block">
                  <span className="label">Badge</span>
                  <select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="input">
                    <option value="">None</option>
                    <option value="BESTSELLER">Best seller</option>
                    <option value="POPULAR">Popular</option>
                    <option value="NEW">New</option>
                  </select>
                </label>
                <label className="block">
                  <span className="label">Rating</span>
                  <input type="number" min={0} max={5} step={0.1} value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="input" />
                </label>
              </div>
              <label className="block">
                <span className="label">Sizes — one per line, “Name: price”</span>
                <textarea value={form.sizesText} onChange={(e) => setForm({ ...form, sizesText: e.target.value })} rows={3} className="input resize-none font-mono text-xs" placeholder={"Small: 750\nMedium: 1150\nLarge: 1650"} />
              </label>
              <label className="block">
                <span className="label">Add-ons — one per line, “Name: price”</span>
                <textarea value={form.addonsText} onChange={(e) => setForm({ ...form, addonsText: e.target.value })} rows={3} className="input resize-none font-mono text-xs" placeholder={"Extra Cheese: 150"} />
              </label>
              {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">{error}</p>}
              <button type="button" onClick={save} disabled={busy} className="btn3d w-full py-2.5 text-sm">
                {busy ? "Saving…" : "Save product"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Toggle({ on, label, tone = "green", onClick }: { on: boolean; label: string; tone?: "green" | "red"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-2 py-0.5 text-[0.6rem] font-extrabold ${
        on
          ? tone === "red"
            ? "bg-red-100 text-red-700"
            : "bg-green-100 text-green-700"
          : "bg-cream text-ink/40 ring-1 ring-sand"
      }`}
    >
      {label}
    </button>
  );
}
