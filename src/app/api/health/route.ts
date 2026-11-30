import { NextResponse } from "next/server";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  let database: "ok" | "unconfigured" | "error" = "unconfigured";
  if (supabaseConfigured()) {
    try {
      const { error } = await getSb().from("settings").select("key").limit(1);
      database = error ? "error" : "ok";
    } catch {
      database = "error";
    }
  }
  return NextResponse.json({
    ok: true,
    database,
    demoMode: !supabaseConfigured(),
    time: new Date().toISOString(),
  });
}
