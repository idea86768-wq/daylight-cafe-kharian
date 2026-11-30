import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { getAdmin } from "@/lib/auth";
import Link from "next/link";
import { rs } from "@/lib/format";

export const dynamic = "force-dynamic";

type Order = {
  order_no: string;
  customer_name: string;
  total: number;
  status: string;
  created_at: string;
};

export default async function AdminDashboard() {
  const admin = await getAdmin();

  if (!supabaseConfigured()) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-extrabold text-forest">Dashboard</h1>
        <div className="card3d p-6">
          <p className="font-display text-lg font-extrabold text-forest">Connect Supabase to go live</p>
          <p className="mt-1 text-sm font-semibold text-ink/60">
            The storefront is running on the bundled sample menu. Add <code>SUPABASE_URL</code> and{" "}
            <code>SUPABASE_SERVICE_ROLE_KEY</code> to the environment, run the SQL migration, and reload
            this page to manage real orders.
          </p>
          <p className="mt-3 text-xs font-semibold text-ink/40">
            Signed in as {admin?.email}. The setup steps are in README.md.
          </p>
        </div>
      </div>
    );
  }

  const sb = getSb();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const day = (offset: number) => new Date(Date.now() - offset * 86400000).toISOString();

  const [recentRes, todayRes, weekRes, monthRes, pendingRes] = await Promise.all([
    sb.from("orders").select("order_no,customer_name,total,status,created_at").order("created_at", { ascending: false }).limit(8),
    sb.from("orders").select("total,status").gte("created_at", startOfToday.toISOString()),
    sb.from("orders").select("total").gte("created_at", day(7)),
    sb.from("orders").select("total").gte("created_at", day(30)),
    sb.from("orders").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);

  const today = (todayRes.data ?? []) as { total: number; status: string }[];
  const week = (weekRes.data ?? []) as { total: number }[];
  const month = (monthRes.data ?? []) as { total: number }[];
  const recent = (recentRes.data ?? []) as Order[];

  const sum = (rows: { total: number }[]) => rows.reduce((acc, row) => acc + Number(row.total || 0), 0);

  const cards = [
    { label: "Today's orders", value: today.length, note: `${rs(sum(today))} revenue` },
    { label: "Pending", value: pendingRes.count ?? 0, note: "status: new" },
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
