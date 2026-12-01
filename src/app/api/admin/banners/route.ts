import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, banners: [], demo: true });
  const { data, error } = await getSb().from("banners").select("*").order("sort_order");
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, banners: data });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const title = String(body.title ?? "").trim().slice(0, 90);
  if (title.length < 2) return NextResponse.json({ ok: false, error: "Title is required" }, { status: 400 });

  const { data, error } = await getSb()
    .from("banners")
    .insert({
      title,
      subtitle: String(body.subtitle ?? "").trim().slice(0, 160),
      image: String(body.image ?? "").slice(0, 500),
      button_text: String(body.buttonText ?? "Order Now").slice(0, 30) || "Order Now",
      button_link: String(body.buttonLink ?? "#menu").slice(0, 200) || "#menu",
      active: body.active !== false,
      sort_order: Math.max(0, Math.floor(Number(body.sortOrder) || 0)),
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, id: data.id });
}
