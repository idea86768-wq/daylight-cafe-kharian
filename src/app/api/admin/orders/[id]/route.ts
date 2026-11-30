import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const STATUSES = ["new", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"];

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });

  let body: { status?: string; message?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const status = String(body.status ?? "");
  if (!STATUSES.includes(status)) return NextResponse.json({ ok: false, error: "Unknown status" }, { status: 400 });

  const sb = getSb();
  const { error } = await sb.from("orders").update({ status }).eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: "Update failed" }, { status: 500 });

  await sb.from("order_messages").insert({
    order_id: id,
    kind: "status",
    body: body.message?.slice(0, 500) || `Status changed to ${status}`,
  });

  return NextResponse.json({ ok: true, status });
}
