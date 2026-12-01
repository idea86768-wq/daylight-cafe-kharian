import OffersClient, { type AdminOfferRow } from "@/components/admin/OffersClient";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { SEED_OFFERS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function AdminOffersPage() {
  if (!supabaseConfigured()) {
    const offers: AdminOfferRow[] = SEED_OFFERS.map((offer, index) => ({
      id: `offer-${index}`,
      title: offer.title,
      description: offer.description,
      image: offer.image,
      oldPrice: offer.oldPrice,
      newPrice: offer.newPrice,
      validLabel: offer.validLabel,
      validUntil: offer.validUntil,
      active: true,
      sortOrder: index,
      items: offer.items.map(([qty, name]) => ({ qty, name })),
    }));
    return <OffersClient offers={offers} demo />;
  }

  const { data } = await getSb().from("offers").select("*, offer_items(*)").order("sort_order");

  const offers: AdminOfferRow[] = ((data ?? []) as Record<string, unknown>[]).map((row) => {
    const items = Array.isArray(row.offer_items) ? (row.offer_items as Record<string, unknown>[]) : [];
    return {
      id: String(row.id),
      title: String(row.title ?? ""),
      description: String(row.description ?? ""),
      image: String(row.image ?? ""),
      oldPrice: row.old_price === null || row.old_price === undefined ? null : Number(row.old_price),
      newPrice: Number(row.new_price ?? 0),
      validLabel: String(row.valid_label ?? ""),
      validUntil: row.valid_until ? String(row.valid_until) : null,
      active: row.active !== false,
      sortOrder: Number(row.sort_order ?? 0),
      items: items.map((item) => ({ name: String(item.name ?? ""), qty: Number(item.qty ?? 1) })),
    };
  });

  return <OffersClient offers={offers} demo={false} />;
}
