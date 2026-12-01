import ProductsClient, { type AdminProduct } from "@/components/admin/ProductsClient";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const doc = await loadDoc();
  const categories = [...doc.categories].sort((a, b) => a.sortOrder - b.sortOrder).map((c) => ({ id: c.id, name: c.name }));
  const products: AdminProduct[] = [...doc.products].sort((a, b) => a.sortOrder - b.sortOrder).map((p) => ({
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
  return <ProductsClient products={products} categories={categories} demo={false} />;
}
