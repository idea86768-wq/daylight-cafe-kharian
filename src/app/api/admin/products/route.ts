import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { parsePairs } from "@/lib/admin-parse";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, products: [], demo: true });
  const { data, error } = await getSb()
    .from("products")
    .select("*, product_sizes(*), addons(*)")
    .order("sort_order");
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, products: data });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const body = (await request.json()) as Record<string, unknown>;
  const name = String(body.name ?? "").trim().slice(0, 120);
  if (name.length < 2) return NextResponse.json({ ok: false, error: "Name is required" }, { status: 400 });

  const sizes = parsePairs(body.sizesText);
  const addons = parsePairs(body.addonsText);
  const price = sizes.length ? Math.min(...sizes.map(([, p]) => p)) : Math.max(0, Math.floor(Number(body.price) || 0));

  const sb = getSb();
  const { data, error } = await sb
    .from("products")
    .insert({
      name,
      category_id: body.categoryId ? String(body.categoryId) : null,
      description: String(body.description ?? "").slice(0, 500),
      image: String(body.image ?? "").slice(0, 500),
      price,
      old_price: body.oldPrice ? Math.max(0, Math.floor(Number(body.oldPrice))) : null,
      badge: String(body.badge ?? "").slice(0, 20),
      rating: Math.min(5, Math.max(0, Number(body.rating) || 4.8)),
      active: body.active !== false,
      out_of_stock: body.outOfStock === true,
      bestseller: body.badge === "BESTSELLER",
      popular: body.badge === "POPULAR" || body.badge === "BESTSELLER",
      sort_order: Math.max(0, Math.floor(Number(body.sortOrder) || 0)),
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const id = String(data.id);
  if (sizes.length) {
    await sb.from("product_sizes").insert(sizes.map(([sizeName, sizePrice], index) => ({ product_id: id, name: sizeName, price: sizePrice, sort_order: index })));
  }
  if (addons.length) {
    await sb.from("addons").insert(addons.map(([addonName, addonPrice], index) => ({ product_id: id, name: addonName, price: addonPrice, sort_order: index })));
  }
  return NextResponse.json({ ok: true, id });
}
