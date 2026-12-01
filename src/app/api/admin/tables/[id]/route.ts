import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const doc = await loadDoc();
  if (!doc.tables) doc.tables = [];
  const before = doc.tables.length;
  doc.tables = doc.tables.filter((t) => t.id !== id);
  if (doc.tables.length === before) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
