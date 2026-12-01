import Link from "next/link";
import { rs } from "@/lib/format";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const doc = await loadDoc();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const dayMs = 86400000;
  const now = Date.now();
  const today = doc.orders.filter((o) => new Date(o.created_at).getTime() >= startOfToday.getTime());
  const week = doc.orders.filter((o) => new Date(o.created_at).getTime() >= now - 7 * dayMs);
  const month = doc.orders.filter((o) => new Date(o.created_at).getTime() >= now - 30 * dayMs);
  const recent = [...doc.orders].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 8);
  const pending = doc.orders.filter((o) => o.status === "new").length;

  const sum = (rows: { total: number }[]) => rows.reduce((acc, row) => acc + Number(row.total || 0), 0);

  const cards = [
    { label: "Today's orders", value: today.length, note: `${rs(sum(today))} revenue` },
    { label: "Pending", value: pending, note: "status: new" },
    { label: "Last 7 days", value: week.length, note: `${rs(sum(week))} revenue` },
    { label: "Last 30 days", value: month.length, note: `${rs(sum(month))} revenue` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-forest">Dashboard</h1>
        <Link href="/admin/orders" className="btn3d px-3 py-1.5 text-xs">
          View orders
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card3d p-4">
            <p className="text-[0.65rem] font-extrabold uppercase tracking-wide text-ink/40">{card.label}</p>
            <p className="font-display text-2xl font-extrabold text-forest">{card.value}</p>
            <p className="text-[0.65rem] font-bold text-gold">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="card3d p-4">
        <h2 className="font-display text-lg font-extrabold text-forest">Latest orders</h2>
        {recent.length === 0 ? (
          <p className="mt-2 text-sm font-semibold text-ink/45">No orders yet — they will appear here.</p>
        ) : (
          <ul className="mt-2 divide-y divide-sand">
            {recent.map((order) => (
              <li key={order.order_no} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-forest">{order.order_no}</p>
                  <p className="truncate text-xs font-semibold text-ink/50">
                    {order.customer_name} · {new Date(order.created_at).toLocaleString("en-PK")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display font-extrabold text-forest">{rs(Number(order.total))}</p>
                  <p className="text-[0.62rem] font-extrabold uppercase text-gold">{order.status.replace(/_/g, " ")}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
