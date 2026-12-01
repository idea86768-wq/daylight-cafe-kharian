"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { countdown, rs } from "@/lib/format";

export type AdminOfferRow = {
  id: string;
  title: string;
  description: string;
  image: string;
  oldPrice: number | null;
  newPrice: number;
  validLabel: string;
  validUntil: string | null;
  active: boolean;
  sortOrder: number;
  items: { name: string; qty: number }[];
};

type Form = {
  title: string;
  description: string;
  image: string;
  oldPrice: string;
  newPrice: string;
  validLabel: string;
  validUntil: string;
  itemsText: string;
  sortOrder: string;
};

const EMPTY: Form = {
  title: "",
  description: "",
  image: "/food/pizza.jpg",
  oldPrice: "",
  newPrice: "",
  validLabel: "",
  validUntil: "",
  itemsText: "",
  sortOrder: "0",
};

/** Converts an ISO timestamp into the value a datetime-local input expects. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes(),
  )}`;
}

function cdLabel(target: string | null, now: number | null): string | null {
  if (!target || now === null) return null;
  const left = countdown(target, now);
  if (!left) return null;
  if (left.done) return "Countdown finished";
  const pad = (n: number) => String(n).padStart(2, "0");
  const days = left.d > 0 ? `${left.d}d ` : "";
  return `${days}${pad(left.h)}:${pad(left.m)}:${pad(left.s)} left`;
}

export default function OffersClient({ offers, demo }: { offers: AdminOfferRow[]; demo: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminOfferRow | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const openNew = () => {
    setEditing("new");
    setForm({ ...EMPTY, sortOrder: String(offers.length) });
    setError("");
  };

  const openEdit = (offer: AdminOfferRow) => {
    setEditing(offer);
    setForm({
      title: offer.title,
      description: offer.description,
      image: offer.image,
      oldPrice: offer.oldPrice ? String(offer.oldPrice) : "",
      newPrice: String(offer.newPrice),
      validLabel: offer.validLabel,
      validUntil: toLocalInput(offer.validUntil),
      itemsText: offer.items.map((item) => `${item.qty}x ${item.name}`).join("\n"),
      sortOrder: String(offer.sortOrder),
    });
    setError("");
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      if (demo) throw new Error("Connect Supabase in Settings → project secrets to manage offers.");
      const isNew = editing === "new";
      const url = isNew ? "/api/admin/offers" : `/api/admin/offers/${(editing as AdminOfferRow).id}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          image: form.image,
          oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
          newPrice: Number(form.newPrice),
          validLabel: form.validLabel,
          validUntil: form.validUntil || null,
          itemsText: form.itemsText,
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

  const toggle = async (offer: AdminOfferRow) => {
    if (demo) return;
    await fetch(`/api/admin/offers/${offer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !offer.active }),
    });
    router.refresh();
  };

  const remove = async (offer: AdminOfferRow) => {
    if (demo) return;
    if (!window.confirm(`Delete offer “${offer.title}”?`)) return;
    await fetch(`/api/admin/offers/${offer.id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold text-forest">Offers</h1>
        <button type="button" onClick={openNew} className="btn3d px-3 py-2 text-xs">
          + Add offer
        </button>
      </div>

      {demo && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
          Demo mode — offers are read-only until Supabase is connected.
        </p>
      )}

      <p className="text-xs font-semibold text-ink/45">
        Set “Ends” to show a live countdown on the storefront offer card.
      </p>

      <div className="space-y-2">
        {offers.map((offer) => {
          const timer = cdLabel(offer.validUntil, now);
          return (
            <div key={offer.id} className="card3d p-3">
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={offer.image || "/food/pizza.jpg"}
                  alt=""
                  className="h-16 w-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-extrabold text-forest">{offer.title}</p>
                  <p className="truncate text-[0.65rem] font-semibold text-ink/45">
                    {offer.description || "No description"}
                  </p>
                  <p className="text-[0.65rem] font-bold text-gold">
                    {rs(offer.newPrice)}
                    {offer.oldPrice ? (
                      <span className="ml-1 text-ink/35 line-through">{rs(offer.oldPrice)}</span>
                    ) : null}
                    {offer.validLabel ? ` · ${offer.validLabel}` : ""}
                  </p>
                  {timer && (
                    <p
                      className={`mt-0.5 text-[0.62rem] font-extrabold ${
                        timer === "Countdown finished" ? "text-red-500" : "text-forest"
                      }`}
                    >
                      ⏳ {timer}
                    </p>
                  )}
                  <div className="mt-1 flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => toggle(offer)}
                      className={`rounded-full px-2 py-0.5 text-[0.6rem] font-extrabold ${
                        offer.active ? "bg-green-100 text-green-700" : "bg-cream text-ink/40 ring-1 ring-sand"
                      }`}
                    >
                      {offer.active ? "Visible" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(offer)}
                      className="rounded-full bg-cream px-2 py-0.5 text-[0.6rem] font-extrabold text-forest ring-1 ring-sand"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(offer)}
                      className="rounded-full bg-red-50 px-2 py-0.5 text-[0.6rem] font-extrabold text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
              {offer.items.length > 0 && (
                <p className="mt-2 border-t border-sand pt-2 text-[0.65rem] font-semibold text-ink/50">
                  {offer.items.map((item) => `${item.qty}× ${item.name}`).join(" · ")}
                </p>
              )}
            </div>
          );
        })}
        {offers.length === 0 && (
          <p className="card3d p-6 text-center text-sm font-semibold text-ink/45">No offers yet.</p>
        )}
      </div>

      {editing && (
        <>
          <div className="fixed inset-0 z-40 bg-forest-dark/45" onClick={() => setEditing(null)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-cream p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-forest">
                {editing === "new" ? "New offer" : "Edit offer"}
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
                  placeholder="Thursday Deal"
                />
              </label>
              <label className="block">
                <span className="label">Description</span>
                <input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input"
                  placeholder="1 Large Pizza + 1L Drink"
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
                  <span className="label">Deal price (Rs)</span>
                  <input
                    type="number"
                    min={1}
                    value={form.newPrice}
                    onChange={(e) => setForm({ ...form, newPrice: e.target.value })}
                    className="input"
                  />
                </label>
                <label className="block">
                  <span className="label">Was price (Rs)</span>
                  <input
                    type="number"
                    min={0}
                    value={form.oldPrice}
                    onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                    className="input"
                  />
                </label>
                <label className="block">
                  <span className="label">Valid label</span>
                  <input
                    value={form.validLabel}
                    onChange={(e) => setForm({ ...form, validLabel: e.target.value })}
                    className="input"
                    placeholder="Every Thursday"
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
                <span className="label">Countdown ends (optional)</span>
                <input
                  type="datetime-local"
                  value={form.validUntil}
                  onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                  className="input"
                />
              </label>
              <label className="block">
                <span className="label">Deal items — one per line, “2x Large Pizza”</span>
                <textarea
                  value={form.itemsText}
                  onChange={(e) => setForm({ ...form, itemsText: e.target.value })}
                  rows={4}
                  className="input resize-none font-mono text-xs"
                  placeholder={"1x Large Pizza (any flavour)\n1x 1L Soft Drink"}
                />
              </label>
              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
                  {error}
                </p>
              )}
              <button type="button" onClick={save} disabled={busy} className="btn3d w-full py-2.5 text-sm">
                {busy ? "Saving…" : "Save offer"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
