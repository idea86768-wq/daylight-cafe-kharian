"use client";

import { useMemo, useState } from "react";
import { rs } from "@/lib/format";

export type AdminCustomerRow = {
  id: string;
  name: string;
  phone: string;
  altPhone: string;
  area: string;
  address: string;
  landmark: string;
  notes: string;
  orders: number;
  spent: number;
  lastOrder: string | null;
  joined: string;
};

export default function CustomersClient({
  customers,
  demo,
}: {
  customers: AdminCustomerRow[];
  demo: boolean;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AdminCustomerRow | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q),
    );
  }, [customers, query]);

  const repeat = customers.filter((c) => c.orders > 1).length;
  const spent = customers.reduce((sum, c) => sum + c.spent, 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-extrabold text-forest">Customers</h1>
        <a
          href="/api/admin/customers/export"
          className={`btn3d px-3 py-2 text-xs ${demo ? "pointer-events-none opacity-40" : ""}`}
          aria-disabled={demo}
        >
          ⬇ Export CSV
        </a>
      </div>

      {demo && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
          Demo mode — customers appear here once Supabase is connected and real orders start coming in.
        </p>
      )}

      <div className="grid grid-cols-3 gap-2">
        <div className="card3d p-3">
          <p className="text-[0.6rem] font-extrabold uppercase tracking-wide text-ink/40">Customers</p>
          <p className="font-display text-xl font-extrabold text-forest">{customers.length}</p>
        </div>
        <div className="card3d p-3">
          <p className="text-[0.6rem] font-extrabold uppercase tracking-wide text-ink/40">Repeat</p>
          <p className="font-display text-xl font-extrabold text-forest">{repeat}</p>
        </div>
        <div className="card3d p-3">
          <p className="text-[0.6rem] font-extrabold uppercase tracking-wide text-ink/40">Total spent</p>
          <p className="font-display text-xl font-extrabold text-forest">{rs(spent)}</p>
        </div>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name, phone, area…"
        aria-label="Search customers"
        className="input"
      />

      <div className="space-y-2">
        {visible.map((customer) => (
          <button
            key={customer.id}
            type="button"
            onClick={() => setSelected(customer)}
            className="card3d flex w-full items-center gap-3 p-3 text-left"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream font-display text-xs font-extrabold text-forest ring-1 ring-sand">
              {customer.name.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-sm font-extrabold text-forest">{customer.name}</span>
              <span className="block truncate text-[0.68rem] font-semibold text-ink/50">
                {customer.phone}
                {customer.area ? ` · ${customer.area}` : ""}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-display text-sm font-extrabold text-forest">{rs(customer.spent)}</span>
              <span className="block text-[0.6rem] font-semibold text-ink/40">
                {customer.orders} order{customer.orders === 1 ? "" : "s"}
              </span>
            </span>
          </button>
        ))}
        {visible.length === 0 && (
          <p className="card3d p-6 text-center text-sm font-semibold text-ink/45">
            {customers.length === 0 ? "No customers yet — they are saved automatically with each order." : "No customers match that search."}
          </p>
        )}
      </div>

      {selected && (
        <>
          <div className="fixed inset-0 z-40 bg-forest-dark/45 backdrop-blur-[1px]" onClick={() => setSelected(null)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-cream p-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-xl font-extrabold text-forest">{selected.name}</h2>
                <p className="text-xs font-semibold text-ink/50">{selected.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close customer"
                className="grid h-9 w-9 place-items-center rounded-full bg-white font-bold text-ink/50 shadow-sm"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 space-y-1.5 rounded-2xl bg-white p-3 text-xs font-semibold text-ink/60 ring-1 ring-sand">
              <p>📞 {selected.phone}{selected.altPhone ? ` / ${selected.altPhone}` : ""}</p>
              {selected.area && <p>📍 {selected.area}</p>}
              {selected.address && <p>{selected.address}</p>}
              {selected.landmark && <p>Near {selected.landmark}</p>}
              {selected.notes && <p className="italic">“{selected.notes}”</p>}
              <p className="border-t border-sand pt-1.5">
                {selected.orders} order{selected.orders === 1 ? "" : "s"} · {rs(selected.spent)} lifetime
              </p>
              {selected.lastOrder && (
                <p>Last order: {new Date(selected.lastOrder).toLocaleString("en-PK")}</p>
              )}
              <p className="text-ink/40">Customer since {new Date(selected.joined).toLocaleDateString("en-PK")}</p>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`tel:${selected.phone}`} className="btn3d px-3 py-2 text-xs">
                Call
              </a>
              <a
                href={`https://wa.me/${selected.phone.replace(/^0/, "92")}`}
                target="_blank"
                rel="noreferrer"
                className="btn-gold px-3 py-2 text-xs"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
