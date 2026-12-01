import CategoriesClient, { type AdminCategoryRow } from "@/components/admin/CategoriesClient";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const doc = await loadDoc();
  const counts = new Map<string, number>();
  for (const p of doc.products) if (p.categoryId) counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
  const categories: AdminCategoryRow[] = [...doc.categories].sort((a, b) => a.sortOrder - b.sortOrder).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: c.icon,
    sortOrder: c.sortOrder,
    active: c.active,
    productCount: counts.get(c.id) ?? 0,
  }));
  return <CategoriesClient categories={categories} demo={false} />;
}
