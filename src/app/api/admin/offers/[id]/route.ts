import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { parseQtyItems } from "@/lib/admin-parse";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const update: Record<string, unknown> = {};

  if (typeof body.title === "string") {
    const title = body.title.trim().slice(0, 90);
    if (title.length < 2) return NextResponse.json({ ok: false, error: "Title is required" }, { status: 400 });
    update.title = title;
  }
  if (typeof body.description === "string") update.description = body.description.trim().slice(0, 200);
  if (typeof body.image === "string") update.image = body.image.slice(0, 500);
  if (body.oldPrice !== undefined) {
    const oldPrice = Math.floor(Number(body.oldPrice) || 0);
    update.old_price = oldPrice > 0 ? oldPrice : null;
  }
  if (body.newPrice !== undefined) {
    const newPrice = Math.max(0, Math.floor(Number(body.newPrice) || 0));
    if (newPrice <= 0) return NextResponse.json({ ok: false, error: "Deal price must be more than 0" }, { status: 400 });
    update.new_price = newPrice;
  }
  if (typeof body.validLabel === "string") update.valid_label = body.validLabel.slice(0, 60);
  if (body.validUntil !== undefined) {
    const raw = String(body.validUntil ?? "").trim();
    const date = raw ? new Date(raw) : null;
    update.valid_until = date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
  }
  if (body.sortOrder !== undefined) update.sort_order = Math.max(0, Math.floor(Number(body.sortOrder) || 0));
  if (typeof body.active === "boolean") update.active = body.active;

  const sb = getSb();

  if (typeof body.itemsText === "string") {
    const items = parseQtyItems(body.itemsText);
    if (items.length === 0) return NextResponse.json({ ok: false, error: "Add at least one deal item" }, { status: 400 });
    await sb.from("offer_items").delete().eq("offer_id", id);
    const { error: itemsError } = await sb
      .from("offer_items")
      .insert(items.map((item) => ({ offer_id: id, name: item.name, qty: item.qty })));
    if (itemsError) return NextResponse.json({ ok: false, error: itemsError.message }, { status: 500 });
  }

  if (Object.keys(update).length) {
    const { error } = await sb.from("offers").update(update).eq("id", id);
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });

  const { error } = await getSb().from("offers").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
