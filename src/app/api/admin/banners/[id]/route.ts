import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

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
  if (typeof body.subtitle === "string") update.subtitle = body.subtitle.trim().slice(0, 160);
  if (typeof body.image === "string") update.image = body.image.slice(0, 500);
  if (typeof body.buttonText === "string") update.button_text = body.buttonText.slice(0, 30) || "Order Now";
  if (typeof body.buttonLink === "string") update.button_link = body.buttonLink.slice(0, 200) || "#menu";
  if (body.sortOrder !== undefined) update.sort_order = Math.max(0, Math.floor(Number(body.sortOrder) || 0));
  if (typeof body.active === "boolean") update.active = body.active;

  if (Object.keys(update).length === 0) return NextResponse.json({ ok: false, error: "Nothing to save" }, { status: 400 });

  const { error } = await getSb().from("banners").update(update).eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });

  const { error } = await getSb().from("banners").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
