import CustomersClient, { type AdminCustomerRow } from "@/components/admin/CustomersClient";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const doc = await loadDoc();
  const stats = new Map<string, { orders: number; spent: number; last: string }>();
  for (const o of doc.orders) {
    const entry = stats.get(o.phone) ?? { orders: 0, spent: 0, last: "" };
    entry.orders += 1;
    entry.spent += Number(o.total) || 0;
    if (!entry.last || o.created_at > entry.last) entry.last = o.created_at;
    stats.set(o.phone, entry);
  }
  const seen = new Map<string, { name: string; phone: string; address: string | null; area: string | null }>();
  for (const o of doc.orders) {
    if (!seen.has(o.phone)) seen.set(o.phone, { name: o.customer_name, phone: o.phone, address: o.address, area: o.area });
  }
  const customers: AdminCustomerRow[] = [...seen.values()].map((c) => {
    const st = stats.get(c.phone);
    return {
      id: c.phone,
      name: c.name,
      phone: c.phone,
      altPhone: "",
      area: c.area ?? "",
      address: c.address ?? "",
      landmark: "",
      notes: "",
      orders: st?.orders ?? 0,
      spent: st?.spent ?? 0,
      lastOrder: st?.last ?? null,
      joined: st?.last ?? new Date().toISOString(),
    };
  });
  return <CustomersClient customers={customers} demo={false} />;
}
