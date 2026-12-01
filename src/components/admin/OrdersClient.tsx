"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { rs, timeLabel } from "@/lib/format";

export type AdminOrderItem = {
  id: string;
  name: string;
  image: string;
  size: string;
  addons: string;
  note: string;
  qty: number;
  unit_price: number;
  line_total: number;
};

export type AdminOrder = {
  id: string;
  order_no: string;
  customer_name: string;
  phone: string;
  alt_phone: string;
  order_type: string;
  table_no: number | null;
  address: string;
  area: string;
  landmark: string;
  lat: number | null;
  lng: number | null;
  preferred_time: string;
  notes: string;
  delivery_instructions: string;
  payment_method: string;
  transaction_id: string;
  status: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  items: AdminOrderItem[];
};

const STATUSES = [
  "new",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_STYLE: Record<string, string> = {
  new: "bg-sky-100 text-sky-700",
  confirmed: "bg-emerald-100 text-emerald-700",
  preparing: "bg-amber-100 text-amber-700",
  out_for_delivery: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const TEMPLATES: Record<string, string> = {
  new: "Assalam o Alaikum {name}, we received your order {order_no} from Daylight Cafe. Total Rs {total}. We will confirm shortly. Thank you!",
  confirmed:
    "Assalam o Alaikum {name}, your order {order_no} from Daylight Cafe is confirmed. Total Rs {total}. It will reach you in about 40 minutes.",
  preparing:
    "Hi {name}, your order {order_no} is being freshly prepared in our kitchen 👨‍🍳. Almost there!",
  out_for_delivery:
    "Hi {name}, your order {order_no} is out for delivery 🛵. Our rider will reach you soon. Total Rs {total}.",
  delivered:
    "Hi {name}, your order {order_no} has been delivered. Enjoy your meal! 💚 Please rate us on Google – Good Food, Great Mood.",
  cancelled:
    "Assalam o Alaikum {name}, sorry – your order {order_no} had to be cancelled. Please contact us on 0302 7517521 for help.",
};

function waLink(order: AdminOrder, status: string) {
  const text = (TEMPLATES[status] ?? TEMPLATES.new)
    .replace(/\{name\}/g, order.customer_name)
    .replace(/\{order_no\}/g, order.order_no)
    .replace(/\{total\}/g, String(order.total));
  return `https://wa.me/${order.phone.replace(/^0/, "92")}?text=${encodeURIComponent(text)}`;
}

export default function OrdersClient({ orders, title = "Orders" }: { orders: AdminOrder[]; title?: string }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [busy, setBusy] = useState(false);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const order of orders) map[order.status] = (map[order.status] ?? 0) + 1;
    return map;
  }, [orders]);

  const visible = orders.filter((order) => filter === "all" || order.status === filter);

  const setStatus = async (order: AdminOrder, status: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Could not update");
      setSelected((current) => (current ? { ...current, status } : current));
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const print = (order: AdminOrder) => {
    setSelected(order);
    window.setTimeout(() => window.print(), 150);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-forest">{title}</h1>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-forest/60 ring-1 ring-sand">
          {orders.length} total
        </span>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {["all", ...STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[0.7rem] font-extrabold transition ${
              filter === status ? "bg-forest text-cream" : "bg-white text-forest/70 ring-1 ring-sand"
            }`}
          >
            {status === "all" ? "All" : STATUS_LABEL[status]}
            <span className="ml-1 opacity-60">{status === "all" ? orders.length : counts[status] ?? 0}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card3d p-8 text-center text-sm font-semibold text-ink/45">No orders here yet.</div>
      ) : (
        <div className="space-y-2">
          {visible.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => setSelected(order)}
              className="card3d flex w-full items-center gap-3 p-3 text-left"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream font-display text-xs font-extrabold text-forest ring-1 ring-sand">
                {order.customer_name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-sm font-extrabold text-forest">{order.order_no}</span>
                  <span className={`rounded-full px-1.5 py-0.5 text-[0.58rem] font-extrabold ${STATUS_STYLE[order.status]}`}>
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                </span>
                <span className="block truncate text-xs font-semibold text-ink/50">
                  {order.customer_name} · {order.phone} · {order.order_type}
                  {order.table_no != null ? ` · Table ${order.table_no}` : ""}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-display text-sm font-extrabold text-forest">{rs(order.total)}</span>
                <span className="block text-[0.6rem] font-semibold text-ink/40">
                  {new Date(order.created_at).toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit" })}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <>
          <div className="fixed inset-0 z-40 bg-forest-dark/45 backdrop-blur-[1px]" onClick={() => setSelected(null)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg overflow-y-auto bg-cream shadow-2xl">
            <div id="print-area" className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-forest">{selected.order_no}</h2>
                  <p className="text-xs font-semibold text-ink/50">
                    {new Date(selected.created_at).toLocaleString("en-PK")} · {selected.order_type}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close order"
                  className="grid h-9 w-9 place-items-center rounded-full bg-white font-bold text-ink/50 shadow-sm print:hidden"
                >
                  ✕
                </button>
              </div>

              <div className="mt-3 rounded-2xl bg-white p-3 text-sm ring-1 ring-sand">
                <p className="font-display font-extrabold text-forest">{selected.customer_name}</p>
                <p className="text-xs font-semibold text-ink/60">
                  {selected.phone}
                  {selected.alt_phone ? ` / ${selected.alt_phone}` : ""}
                </p>
                {selected.table_no != null && (
                  <p className="mt-1 text-xs font-semibold text-ink/60">🪑 Table {selected.table_no}</p>
                )}
                {selected.order_type === "delivery" && (
                  <p className="mt-1 text-xs font-semibold text-ink/60">
                    📍 {selected.address}, {selected.area}
                    {selected.landmark ? ` (near ${selected.landmark})` : ""}
                  </p>
                )}
                <p className="mt-1 text-xs font-semibold text-ink/60">🕒 {timeLabel(selected.preferred_time)}</p>
                {selected.lat && selected.lng && (
                  <a
                    href={`https://maps.google.com/?q=${selected.lat},${selected.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-xs font-extrabold text-leaf underline"
                  >
                    Open map
                  </a>
                )}
              </div>

              <ul className="mt-3 space-y-1.5">
                {selected.items.map((item) => (
                  <li key={item.id} className="flex gap-2 rounded-xl bg-white px-3 py-2 text-xs ring-1 ring-sand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image || "/food/pizza.jpg"} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-extrabold text-forest">
                        {item.qty}× {item.name}
                      </p>
                      {item.size && <p className="text-ink/50">{item.size}</p>}
                      {item.addons && <p className="text-ink/50">+ {item.addons}</p>}
                      {item.note && <p className="italic text-gold">“{item.note}”</p>}
                    </div>
                    <p className="font-display font-extrabold text-forest">{rs(item.line_total)}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-3 rounded-2xl bg-white p-3 text-xs font-semibold text-ink/60 ring-1 ring-sand">
                <p className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{rs(selected.subtotal)}</span>
                </p>
                <p className="flex justify-between">
                  <span>Delivery</span>
                  <span>{rs(selected.delivery_fee)}</span>
                </p>
                <p className="mt-1 flex justify-between border-t border-sand pt-1 font-display text-base font-extrabold text-forest">
                  <span>Total</span>
                  <span>{rs(selected.total)}</span>
                </p>
                <p className="mt-2">
                  Payment: <b className="uppercase">{selected.payment_method}</b>
                  {selected.transaction_id ? ` · TID ${selected.transaction_id}` : ""}
                </p>
                {selected.delivery_instructions && <p>Delivery notes: {selected.delivery_instructions}</p>}
                {selected.notes && <p>Order notes: {selected.notes}</p>}
              </div>

              <p className="mt-3 text-[0.62rem] font-bold uppercase tracking-wider text-ink/40">Status</p>
              <div className="mt-1 flex flex-wrap gap-1.5 print:hidden">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={busy}
                    onClick={() => setStatus(selected, status)}
                    className={`rounded-full px-2.5 py-1 text-[0.65rem] font-extrabold transition ${
                      selected.status === status ? "bg-forest text-cream" : "bg-white text-forest/70 ring-1 ring-sand"
                    }`}
                  >
                    {STATUS_LABEL[status]}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-2 print:hidden">
                <a href={waLink(selected, selected.status)} target="_blank" rel="noreferrer" className="btn-gold px-3 py-2 text-xs">
                  Reply on WhatsApp
                </a>
                <a href={`tel:${selected.phone}`} className="btn3d px-3 py-2 text-xs">
                  Call customer
                </a>
                <button type="button" onClick={() => print(selected)} className="rounded-full bg-white px-3 py-2 text-xs font-extrabold text-forest ring-1 ring-sand">
                  Print receipt
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
