import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { SEED_SETTINGS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, settings: SEED_SETTINGS, demo: true });
  const { data, error } = await getSb().from("settings").select("key,value");
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  const settings: Record<string, string> = { ...SEED_SETTINGS };
  for (const row of data ?? []) settings[String(row.key)] = String(row.value ?? "");
  return NextResponse.json({ ok: true, settings });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  let body: { settings?: Record<string, unknown> };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const rows = Object.entries(body.settings ?? {})
    .filter(([key]) => /^[a-zA-Z0-9_]{1,60}$/.test(key))
    .map(([key, value]) => ({ key, value: String(value ?? "").slice(0, 1000) }));

  if (rows.length === 0) return NextResponse.json({ ok: false, error: "Nothing to save" }, { status: 400 });

  const { error } = await getSb().from("settings").upsert(rows, { onConflict: "key" });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
