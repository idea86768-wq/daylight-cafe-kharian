import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import OrdersClient, { type AdminOrder } from "@/components/admin/OrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  if (!supabaseConfigured()) {
    return (
      <div className="card3d p-6">
        <h1 className="font-display text-2xl font-extrabold text-forest">Orders</h1>
        <p className="mt-2 text-sm font-semibold text-ink/60">
          Connect Supabase to receive and manage live orders. Until then the storefront accepts orders in
          demo mode (WhatsApp only).
        </p>
      </div>
    );
  }

  const sb = getSb();
  const { data: orders } = await sb
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(80);

  const ids = (orders ?? []).map((o: { id: string }) => o.id);
  const { data: items } = ids.length
    ? await sb.from("order_items").select("*").in("order_id", ids)
    : { data: [] };

  const list = (orders ?? []).map((row: Record<string, unknown>) => ({
    ...(row as AdminOrder),
    items: (items ?? []).filter((item: Record<string, unknown>) => item.order_id === row.id),
  })) as AdminOrder[];

  return <OrdersClient orders={list} />;
}
