import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc } from "@/lib/store";
import type { Settings } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const doc = await loadDoc();
  return NextResponse.json({ ok: true, settings: doc.settings });
}

export async function PATCH(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const body = (await request.json()) as { settings?: Record<string, unknown> };
  const doc = await loadDoc();
  const settings = doc.settings as Settings;
  const incoming = body.settings ?? {};
  for (const [k, v] of Object.entries(incoming)) {
    if (typeof v === "string") settings[k] = v.slice(0, 2000);
  }
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
