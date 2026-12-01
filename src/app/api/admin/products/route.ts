import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc, genId } from "@/lib/store";
import { parsePairs } from "@/lib/admin-parse";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const doc = await loadDoc();
  const products = [...doc.products].sort((a, b) => a.sortOrder - b.sortOrder);
  return NextResponse.json({ ok: true, products });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await request.json()) as Record<string, unknown>;
  const name = String(body.name ?? "").trim().slice(0, 120);
  if (name.length < 2) return NextResponse.json({ ok: false, error: "Name is required" }, { status: 400 });

  const sizes = parsePairs(body.sizesText);
  const addons = parsePairs(body.addonsText);
  const price = sizes.length ? Math.min(...sizes.map(([, p]) => p)) : Math.max(0, Math.floor(Number(body.price) || 0));

  const doc = await loadDoc();
  const id = genId();
  const newProduct = {
    id,
    categoryId: body.categoryId ? String(body.categoryId) : null,
    name,
    description: String(body.description ?? "").slice(0, 500),
    image: String(body.image ?? "").slice(0, 500),
    price,
    oldPrice: body.oldPrice ? Math.max(0, Math.floor(Number(body.oldPrice))) : null,
    badge: String(body.badge ?? "").slice(0, 20),
    rating: Math.min(5, Math.max(0, Number(body.rating) || 4.8)),
    active: body.active !== false,
    outOfStock: body.outOfStock === true,
    bestseller: body.badge === "BESTSELLER",
    popular: body.badge === "POPULAR" || body.badge === "BESTSELLER",
    sortOrder: Math.max(0, Math.floor(Number(body.sortOrder) || 0)),
    sizes: sizes.map(([sizeName, sizePrice], index) => ({ id: `${id}-s${index}`, name: sizeName, price: sizePrice })),
    addons: addons.map(([addonName, addonPrice], index) => ({ id: `${id}-a${index}`, name: addonName, price: addonPrice })),
  };
  doc.products.push(newProduct);
  await saveDoc(doc);
  return NextResponse.json({ ok: true, id });
}
