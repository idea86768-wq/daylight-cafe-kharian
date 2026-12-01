import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { parseQtyItems } from "@/lib/admin-parse";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, offers: [], demo: true });
  const { data, error } = await getSb().from("offers").select("*, offer_items(*)").order("sort_order");
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, offers: data });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const title = String(body.title ?? "").trim().slice(0, 90);
  if (title.length < 2) return NextResponse.json({ ok: false, error: "Title is required" }, { status: 400 });

  const newPrice = Math.max(0, Math.floor(Number(body.newPrice) || 0));
  if (newPrice <= 0) return NextResponse.json({ ok: false, error: "Deal price must be more than 0" }, { status: 400 });

  const oldPriceRaw = Number(body.oldPrice);
  const oldPrice = Number.isFinite(oldPriceRaw) && oldPriceRaw > 0 ? Math.floor(oldPriceRaw) : null;

  const untilRaw = String(body.validUntil ?? "").trim();
  const untilDate = untilRaw ? new Date(untilRaw) : null;
  const validUntil =
    untilDate && !Number.isNaN(untilDate.getTime()) ? untilDate.toISOString() : null;

  const items = parseQtyItems(body.itemsText);
  if (items.length === 0) return NextResponse.json({ ok: false, error: "Add at least one deal item" }, { status: 400 });

  const sb = getSb();
  const { data, error } = await sb
    .from("offers")
    .insert({
      title,
      description: String(body.description ?? "").trim().slice(0, 200),
      image: String(body.image ?? "").slice(0, 500),
      old_price: oldPrice,
      new_price: newPrice,
      valid_label: String(body.validLabel ?? "").slice(0, 60),
      valid_until: validUntil,
      active: body.active !== false,
      sort_order: Math.max(0, Math.floor(Number(body.sortOrder) || 0)),
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const offerId = String(data.id);
  const { error: itemsError } = await sb
    .from("offer_items")
    .insert(items.map((item) => ({ offer_id: offerId, name: item.name, qty: item.qty })));
  if (itemsError) return NextResponse.json({ ok: false, error: itemsError.message }, { status: 500 });

  return NextResponse.json({ ok: true, id: offerId });
}
