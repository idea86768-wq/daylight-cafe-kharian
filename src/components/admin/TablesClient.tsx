"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type AdminTable = { id: string; number: number; createdAt: string };

export default function TablesClient({ tables }: { tables: AdminTable[] }) {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const add = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Could not add table");
      setNumber("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add table");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (table: AdminTable) => {
    if (!window.confirm(`Remove Table ${table.number}?`)) return;
    await fetch(`/api/admin/tables/${table.id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-forest">Tables</h1>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-forest/60 ring-1 ring-sand">
          {tables.length} total
        </span>
      </div>

      <div className="card3d space-y-2 p-3">
        <p className="text-xs font-semibold text-ink/60">
          Add a table — enter its number and a QR code will be generated for the menu.
        </p>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            max={999}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="Table number"
            className="input"
            aria-label="Table number"
          />
          <button
            type="button"
            onClick={add}
            disabled={busy}
            className="btn3d shrink-0 px-4 py-2 text-xs"
          >
            {busy ? "Adding…" : "Add table"}
          </button>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">{error}</p>}
      </div>

      {tables.length === 0 ? (
        <div className="card3d p-8 text-center text-sm font-semibold text-ink/45">No tables yet. Add one above.</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => {
            const url = `${origin}/menu?table=${table.number}`;
            const qr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;
            return (
              <div key={table.id} className="card3d flex flex-col items-center gap-2 p-3">
                <p className="font-display text-lg font-extrabold text-forest">Table {table.number}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt={`QR code for Table ${table.number}`} className="h-40 w-40 rounded-xl ring-1 ring-sand" />
                <p className="break-all text-center text-[0.6rem] font-semibold text-ink/50">{url}</p>
                <div className="flex gap-2">
                  <a
                    href={qr}
                    download={`table-${table.number}-qr.png`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-forest ring-1 ring-sand"
                  >
                    Download QR
                  </a>
                  <button
                    type="button"
                    onClick={() => remove(table)}
                    className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-extrabold text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
