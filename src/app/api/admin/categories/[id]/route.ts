import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { slugify } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const update: Record<string, unknown> = {};

  if (typeof body.name === "string") {
    const name = body.name.trim().slice(0, 60);
    if (name.length < 2) return NextResponse.json({ ok: false, error: "Name is required" }, { status: 400 });
    update.name = name;
  }
  if (typeof body.slug === "string" && body.slug.trim()) update.slug = slugify(body.slug).slice(0, 60);
  if (typeof body.icon === "string") update.icon = body.icon.trim().slice(0, 8) || "🍽️";
  if (body.sortOrder !== undefined) update.sort_order = Math.max(0, Math.floor(Number(body.sortOrder) || 0));
  if (typeof body.active === "boolean") update.active = body.active;

  if (Object.keys(update).length === 0) return NextResponse.json({ ok: false, error: "Nothing to save" }, { status: 400 });

  const { error } = await getSb().from("categories").update(update).eq("id", id);
  if (error) {
    const duplicate = /duplicate|unique/i.test(error.message);
    return NextResponse.json(
      { ok: false, error: duplicate ? "That slug is already used" : error.message },
      { status: duplicate ? 409 : 500 },
    );
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });

  const { error } = await getSb().from("categories").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
