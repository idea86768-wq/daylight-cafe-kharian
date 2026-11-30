import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, newCount: 0, latest: null });

  const sb = getSb();
  const [countRes, latestRes] = await Promise.all([
    sb.from("orders").select("id", { count: "exact", head: true }).eq("status", "new"),
    sb
      .from("orders")
      .select("order_no,customer_name,total,created_at,id")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    ok: true,
    newCount: countRes.count ?? 0,
    latest: latestRes.data ?? null,
  });
}
