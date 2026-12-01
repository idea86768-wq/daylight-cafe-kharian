import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { slugify } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, categories: [], demo: true });
  const { data, error } = await getSb().from("categories").select("*").order("sort_order");
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, categories: data });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = String(body.name ?? "").trim().slice(0, 60);
  if (name.length < 2) return NextResponse.json({ ok: false, error: "Name is required" }, { status: 400 });

  const slug = slugify(String(body.slug ?? "") || name).slice(0, 60) || `cat-${Date.now()}`;
  const icon = String(body.icon ?? "").trim().slice(0, 8) || "🍽️";

  const { data, error } = await getSb()
    .from("categories")
    .insert({
      name,
      slug,
      icon,
      sort_order: Math.max(0, Math.floor(Number(body.sortOrder) || 0)),
      active: body.active !== false,
    })
    .select("id")
    .single();

  if (error) {
    const duplicate = /duplicate|unique/i.test(error.message);
    return NextResponse.json(
      { ok: false, error: duplicate ? "That slug is already used" : error.message },
      { status: duplicate ? 409 : 500 },
    );
  }
  return NextResponse.json({ ok: true, id: data.id });
}
