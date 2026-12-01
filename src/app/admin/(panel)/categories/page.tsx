import CategoriesClient, { type AdminCategoryRow } from "@/components/admin/CategoriesClient";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { demoCategories, demoProducts } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  if (!supabaseConfigured()) {
    const demo = demoProducts();
    const categories: AdminCategoryRow[] = demoCategories().map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      icon: category.icon,
      sortOrder: category.sortOrder,
      active: category.active,
      productCount: demo.filter((product) => product.categoryId === category.id).length,
    }));
    return <CategoriesClient categories={categories} demo />;
  }

  const sb = getSb();
  const [categoriesRes, productsRes] = await Promise.all([
    sb.from("categories").select("*").order("sort_order"),
    sb.from("products").select("category_id"),
  ]);

  const counts = new Map<string, number>();
  for (const row of (productsRes.data ?? []) as { category_id: string | null }[]) {
    if (row.category_id) counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }

  const categories: AdminCategoryRow[] = ((categoriesRes.data ?? []) as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    name: String(row.name ?? ""),
    slug: String(row.slug ?? ""),
    icon: String(row.icon ?? "🍽️"),
    sortOrder: Number(row.sort_order ?? 0),
    active: row.active !== false,
    productCount: counts.get(String(row.id)) ?? 0,
  }));

  return <CategoriesClient categories={categories} demo={false} />;
}
