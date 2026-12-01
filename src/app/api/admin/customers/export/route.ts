import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function cell(value: unknown): string {
  const text = String(value ?? "");
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET() {
  if (!(await getAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!supabaseConfigured()) {
    return new Response("Supabase is not configured — no customers to export.", { status: 503 });
  }

  const sb = getSb();
  const [customersRes, ordersRes] = await Promise.all([
    sb
      .from("customers")
      .select("id,name,phone,alt_phone,address,area,landmark,notes,created_at")
      .order("created_at", { ascending: false }),
    sb.from("orders").select("customer_id,total,created_at"),
  ]);

  if (customersRes.error) {
    return new Response(`Export failed: ${customersRes.error.message}`, { status: 500 });
  }

  const stats = new Map<string, { orders: number; spent: number; last: string }>();
  for (const row of (ordersRes.data ?? []) as { customer_id: string | null; total: number; created_at: string }[]) {
    if (!row.customer_id) continue;
    const entry = stats.get(row.customer_id) ?? { orders: 0, spent: 0, last: "" };
    entry.orders += 1;
    entry.spent += Number(row.total) || 0;
    if (!entry.last || row.created_at > entry.last) entry.last = row.created_at;
    stats.set(row.customer_id, entry);
  }

  const header = [
    "Name",
    "Phone",
    "Alt phone",
    "Area",
    "Address",
    "Landmark",
    "Orders",
    "Total spent (Rs)",
    "Last order",
    "Notes",
    "Joined",
  ];

  const lines = [header.map(cell).join(",")];
  for (const row of (customersRes.data ?? []) as Record<string, string>[]) {
    const stat = stats.get(String(row.id));
    lines.push(
      [
        row.name,
        row.phone,
        row.alt_phone,
        row.area,
        row.address,
        row.landmark,
        stat?.orders ?? 0,
        stat?.spent ?? 0,
        stat?.last ? new Date(stat.last).toISOString() : "",
        row.notes,
        row.created_at ? new Date(row.created_at).toISOString() : "",
      ]
        .map(cell)
        .join(","),
    );
  }

  const csv = `\uFEFF${lines.join("\r\n")}`;
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="daylight-customers-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
