import CustomersClient, { type AdminCustomerRow } from "@/components/admin/CustomersClient";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  if (!supabaseConfigured()) {
    return <CustomersClient customers={[]} demo />;
  }

  const sb = getSb();
  const [customersRes, ordersRes] = await Promise.all([
    sb
      .from("customers")
      .select("id,name,phone,alt_phone,address,area,landmark,notes,created_at")
      .order("created_at", { ascending: false })
      .limit(300),
    sb.from("orders").select("customer_id,total,created_at"),
  ]);

  const stats = new Map<string, { orders: number; spent: number; last: string }>();
  for (const order of (ordersRes.data ?? []) as {
    customer_id: string | null;
    total: number;
    created_at: string;
  }[]) {
    if (!order.customer_id) continue;
    const entry = stats.get(order.customer_id) ?? { orders: 0, spent: 0, last: "" };
    entry.orders += 1;
    entry.spent += Number(order.total) || 0;
    if (!entry.last || order.created_at > entry.last) entry.last = order.created_at;
    stats.set(order.customer_id, entry);
  }

  const customers: AdminCustomerRow[] = ((customersRes.data ?? []) as Record<string, unknown>[]).map((row) => {
    const stat = stats.get(String(row.id));
    return {
      id: String(row.id),
      name: String(row.name ?? ""),
      phone: String(row.phone ?? ""),
      altPhone: String(row.alt_phone ?? ""),
      area: String(row.area ?? ""),
      address: String(row.address ?? ""),
      landmark: String(row.landmark ?? ""),
      notes: String(row.notes ?? ""),
      orders: stat?.orders ?? 0,
      spent: stat?.spent ?? 0,
      lastOrder: stat?.last ? stat.last : null,
      joined: String(row.created_at ?? new Date().toISOString()),
    };
  });

  return <CustomersClient customers={customers} demo={false} />;
}
