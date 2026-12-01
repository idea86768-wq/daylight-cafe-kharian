import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: true, messages: [], unread: 0, demo: true });
  }

  const sb = getSb();
  const [messagesRes, unreadRes] = await Promise.all([
    sb.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200),
    sb.from("contact_messages").select("id", { count: "exact", head: true }).eq("read", false),
  ]);

  if (messagesRes.error) {
    return NextResponse.json({ ok: false, error: messagesRes.error.message }, { status: 500 });
  }
  return NextResponse.json({
    ok: true,
    messages: messagesRes.data ?? [],
    unread: unreadRes.count ?? 0,
  });
}
