import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  if (typeof body.read !== "boolean") return NextResponse.json({ ok: false, error: "Nothing to save" }, { status: 400 });
  const doc = await loadDoc();
  const m = doc.messages.find((x) => x.id === id);
  if (!m) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  m.read = body.read;
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const doc = await loadDoc();
  doc.messages = doc.messages.filter((m) => m.id !== id);
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
