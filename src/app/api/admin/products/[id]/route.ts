import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { parsePairs } from "@/lib/admin-parse";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });

  const body = (await request.json()) as Record<string, unknown>;
  const update: Record<string, unknown> = {};

  if (typeof body.name === "string") update.name = body.name.trim().slice(0, 120);
  if (typeof body.description === "string") update.description = body.description.slice(0, 500);
  if (typeof body.image === "string") update.image = body.image.slice(0, 500);
  if (typeof body.badge === "string") update.badge = body.badge.slice(0, 20);
  if (body.categoryId !== undefined) update.category_id = body.categoryId ? String(body.categoryId) : null;
  if (body.price !== undefined) update.price = Math.max(0, Math.floor(Number(body.price) || 0));
  if (body.oldPrice !== undefined) update.old_price = body.oldPrice ? Math.floor(Number(body.oldPrice)) : null;
  if (body.rating !== undefined) update.rating = Math.min(5, Math.max(0, Number(body.rating) || 4.8));
  if (typeof body.active === "boolean") update.active = body.active;
  if (typeof body.outOfStock === "boolean") update.out_of_stock = body.outOfStock;
  if (typeof body.bestseller === "boolean") update.bestseller = body.bestseller;
  if (typeof body.popular === "boolean") update.popular = body.popular;

  const sb = getSb();

  if (typeof body.sizesText === "string") {
    const sizes = parsePairs(body.sizesText);
    await sb.from("product_sizes").delete().eq("product_id", id);
    if (sizes.length) {
      await sb.from("product_sizes").insert(sizes.map(([sizeName, sizePrice], index) => ({ product_id: id, name: sizeName, price: sizePrice, sort_order: index })));
      update.price = Math.min(...sizes.map(([, p]) => p));
    }
  }

  if (typeof body.addonsText === "string") {
    const addons = parsePairs(body.addonsText);
    await sb.from("addons").delete().eq("product_id", id);
    if (addons.length) {
      await sb.from("addons").insert(addons.map(([addonName, addonPrice], index) => ({ product_id: id, name: addonName, price: addonPrice, sort_order: index })));
    }
  }

  if (Object.keys(update).length) {
    const { error } = await sb.from("products").update(update).eq("id", id);
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });
  const { error } = await getSb().from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
