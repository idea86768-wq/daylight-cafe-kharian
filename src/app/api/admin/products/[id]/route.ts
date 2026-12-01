import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc } from "@/lib/store";
import { parsePairs } from "@/lib/admin-parse";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });

  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;

  const doc = await loadDoc();
  const product = doc.products.find((p) => p.id === id);
  if (!product) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });

  if (typeof body.name === "string") product.name = body.name.trim().slice(0, 120);
  if (typeof body.description === "string") product.description = body.description.slice(0, 500);
  if (typeof body.image === "string") product.image = body.image.slice(0, 500);
  if (typeof body.badge === "string") product.badge = body.badge.slice(0, 20);
  if (body.categoryId !== undefined) product.categoryId = body.categoryId ? String(body.categoryId) : null;
  if (body.price !== undefined) product.price = Math.max(0, Math.floor(Number(body.price) || 0));
  if (body.oldPrice !== undefined) product.oldPrice = body.oldPrice ? Math.floor(Number(body.oldPrice)) : null;
  if (body.rating !== undefined) product.rating = Math.min(5, Math.max(0, Number(body.rating) || 4.8));
  if (typeof body.active === "boolean") product.active = body.active;
  if (typeof body.outOfStock === "boolean") product.outOfStock = body.outOfStock;
  if (typeof body.bestseller === "boolean") product.bestseller = body.bestseller;
  if (typeof body.popular === "boolean") product.popular = body.popular;
  if (body.sortOrder !== undefined) product.sortOrder = Math.max(0, Math.floor(Number(body.sortOrder) || 0));

  if (typeof body.sizesText === "string") {
    const sizes = parsePairs(body.sizesText);
    product.sizes = sizes.map(([sizeName, sizePrice], index) => ({ id: `${id}-s${index}`, name: sizeName, price: sizePrice }));
    if (sizes.length) product.price = Math.min(...sizes.map(([, p]) => p));
  }
  if (typeof body.addonsText === "string") {
    const addons = parsePairs(body.addonsText);
    product.addons = addons.map(([addonName, addonPrice], index) => ({ id: `${id}-a${index}`, name: addonName, price: addonPrice }));
  }

  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const doc = await loadDoc();
  doc.products = doc.products.filter((p) => p.id !== id);
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
