import OffersClient, { type AdminOfferRow } from "@/components/admin/OffersClient";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminOffersPage() {
  const doc = await loadDoc();
  const offers: AdminOfferRow[] = [...doc.offers].sort((a, b) => a.sortOrder - b.sortOrder).map((o) => ({
    id: o.id,
    title: o.title,
    description: o.description,
    image: o.image,
    oldPrice: o.oldPrice,
    newPrice: o.newPrice,
    validLabel: o.validLabel,
    validUntil: o.validUntil,
    active: o.active,
    sortOrder: o.sortOrder,
    items: o.items.map((i) => ({ name: i.name, qty: i.qty })),
  }));
  return <OffersClient offers={offers} demo={false} />;
}
