import ProductsClient, { type AdminProduct } from "@/components/admin/ProductsClient";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { demoCategories, demoProducts } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  if (!supabaseConfigured()) {
    const categories = demoCategories().map((c) => ({ id: c.id, name: c.name }));
    const products: AdminProduct[] = demoProducts().map((p) => ({
      id: p.id,
      name: p.name,
      categoryId: p.categoryId,
      description: p.description,
      image: p.image,
      price: p.price,
      oldPrice: p.oldPrice,
      badge: p.badge,
      rating: p.rating,
      active: p.active,
      outOfStock: p.outOfStock,
      sizes: p.sizes.map((s) => ({ name: s.name, price: s.price })),
      addons: p.addons.map((a) => ({ name: a.name, price: a.price })),
    }));
    return <ProductsClient products={products} categories={categories} demo />;
  }

  const sb = getSb();
  const [productsRes, categoriesRes] = await Promise.all([
    sb.from("products").select("*, product_sizes(*), addons(*)").order("sort_order"),
    sb.from("categories").select("id,name").order("sort_order"),
  ]);

  const products: AdminProduct[] = (productsRes.data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    name: String(row.name),
    categoryId: row.category_id ? String(row.category_id) : null,
    description: String(row.description ?? ""),
    image: String(row.image ?? ""),
    price: Number(row.price ?? 0),
    oldPrice: row.old_price === null || row.old_price === undefined ? null : Number(row.old_price),
    badge: String(row.badge ?? ""),
    rating: Number(row.rating ?? 4.8),
    active: row.active !== false,
    outOfStock: row.out_of_stock === true,
    sizes: (Array.isArray(row.product_sizes) ? row.product_sizes : []).map(
      (s: Record<string, unknown>) => ({ name: String(s.name), price: Number(s.price ?? 0) }),
    ),
    addons: (Array.isArray(row.addons) ? row.addons : []).map((a: Record<string, unknown>) => ({
      name: String(a.name),
      price: Number(a.price ?? 0),
    })),
  }));

  return (
    <ProductsClient
      products={products}
      categories={(categoriesRes.data ?? []).map((c: { id: string; name: string }) => ({ id: c.id, name: c.name }))}
      demo={false}
    />
  );
}
