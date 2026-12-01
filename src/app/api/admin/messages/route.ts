import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const doc = await loadDoc();
  const messages = [...doc.messages].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 200);
  const unread = doc.messages.filter((m) => !m.read).length;
  return NextResponse.json({ ok: true, messages, unread });
}
