import OrdersClient, { type AdminOrder } from "@/components/admin/OrdersClient";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminTableOrdersPage() {
  const doc = await loadDoc();
  const list = [...doc.orders]
    .filter((o) => o.table_no != null)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .slice(0, 80)
    .map((o) => ({
      id: o.id,
      order_no: o.order_no,
      customer_name: o.customer_name,
      phone: o.phone,
      alt_phone: o.alt_phone ?? "",
      order_type: o.order_type,
      table_no: o.table_no ?? null,
      address: o.address ?? "",
      area: o.area ?? "",
      landmark: o.landmark ?? "",
      lat: o.lat,
      lng: o.lng,
      preferred_time: o.preferred_time ?? "ASAP",
      notes: o.notes ?? "",
      delivery_instructions: o.instructions ?? "",
      payment_method: o.payment_method,
      transaction_id: o.transaction_id ?? "",
      status: o.status,
      subtotal: o.subtotal,
      delivery_fee: o.delivery_fee,
      total: o.total,
      created_at: o.created_at,
      items: o.items.map((it, i) => ({ id: `${o.id}-${i}`, name: it.name, image: it.image ?? "", size: it.size, addons: it.addons, note: it.note, qty: it.qty, unit_price: it.unit_price, line_total: it.line_total })),
    })) as unknown as AdminOrder[];
  return <OrdersClient orders={list} title="Table Orders" />;
}
