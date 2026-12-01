"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export type AdminCategoryRow = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
  active: boolean;
  productCount: number;
};

type Form = { name: string; slug: string; icon: string; sortOrder: string };

const EMPTY: Form = { name: "", slug: "", icon: "🍽️", sortOrder: "0" };

export default function CategoriesClient({
  categories,
  demo,
}: {
  categories: AdminCategoryRow[];
  demo: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<AdminCategoryRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const visible = useMemo(
    () => categories.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())),
    [categories, query],
  );

  const openNew = () => {
    setEditing("new");
    setForm(EMPTY);
    setError("");
  };

  const openEdit = (category: AdminCategoryRow) => {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      icon: category.icon,
      sortOrder: String(category.sortOrder),
    });
    setError("");
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      if (demo) throw new Error("Connect Supabase in Settings → project secrets to manage categories.");
      const isNew = editing === "new";
      const url = isNew ? "/api/admin/categories" : `/api/admin/categories/${(editing as AdminCategoryRow).id}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          slug: form.slug,
          icon: form.icon,
          sortOrder: Number(form.sortOrder) || 0,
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

  const toggle = async (category: AdminCategoryRow) => {
    if (demo) return;
    await fetch(`/api/admin/categories/${category.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !category.active }),
    });
    router.refresh();
  };

  const remove = async (category: AdminCategoryRow) => {
    if (demo) return;
    const warning = category.productCount
      ? `${category.name} has ${category.productCount} product(s). They will become uncategorised. Delete anyway?`
      : `Delete ${category.name}?`;
    if (!window.confirm(warning)) return;
    await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold text-forest">Categories</h1>
        <button type="button" onClick={openNew} className="btn3d px-3 py-2 text-xs">
          + Add category
        </button>
      </div>

      {demo && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
          Demo mode — categories are read-only until Supabase is connected.
        </p>
      )}

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search categories…"
        aria-label="Search categories"
        className="input"
      />

      <div className="space-y-2">
        {visible.map((category) => (
          <div key={category.id} className="card3d flex items-center gap-3 p-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cream text-xl ring-1 ring-sand">
              {category.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-extrabold text-forest">{category.name}</p>
              <p className="text-[0.65rem] font-bold text-ink/45">
                /{category.slug} · {category.productCount} product{category.productCount === 1 ? "" : "s"} · sort{" "}
                {category.sortOrder}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => toggle(category)}
                  className={`rounded-full px-2 py-0.5 text-[0.6rem] font-extrabold ${
                    category.active ? "bg-green-100 text-green-700" : "bg-cream text-ink/40 ring-1 ring-sand"
                  }`}
                >
                  {category.active ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  className="rounded-full bg-cream px-2 py-0.5 text-[0.6rem] font-extrabold text-forest ring-1 ring-sand"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(category)}
                  className="rounded-full bg-red-50 px-2 py-0.5 text-[0.6rem] font-extrabold text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="card3d p-6 text-center text-sm font-semibold text-ink/45">No categories found.</p>
        )}
      </div>

      {editing && (
        <>
          <div className="fixed inset-0 z-40 bg-forest-dark/45" onClick={() => setEditing(null)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-cream p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-forest">
                {editing === "new" ? "New category" : `Edit ${editing.name}`}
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
                <span className="label">Name</span>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input"
                  placeholder="Pizzas"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="label">Icon (emoji)</span>
                  <input
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="input"
                    maxLength={4}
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
                <span className="label">Slug (optional — generated from the name)</span>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="input font-mono text-xs"
                  placeholder="pizzas"
                />
              </label>
              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
                  {error}
                </p>
              )}
              <button type="button" onClick={save} disabled={busy} className="btn3d w-full py-2.5 text-sm">
                {busy ? "Saving…" : "Save category"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
