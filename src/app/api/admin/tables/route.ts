import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc, genId } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const doc = await loadDoc();
  const tables = [...(doc.tables ?? [])].sort((a, b) => a.number - b.number);
  return NextResponse.json({ ok: true, tables });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const body = (await request.json()) as { number?: number | string };
  const number = Math.floor(Number(body.number));
  if (!Number.isFinite(number) || number < 1 || number > 999) {
    return NextResponse.json({ ok: false, error: "Enter a valid table number (1-999)." }, { status: 400 });
  }
  const doc = await loadDoc();
  if (!doc.tables) doc.tables = [];
  if (doc.tables.some((t) => t.number === number)) {
    return NextResponse.json({ ok: false, error: `Table ${number} already exists.` }, { status: 409 });
  }
  const table = { id: genId(), number, created_at: new Date().toISOString() };
  doc.tables.push(table);
  await saveDoc(doc);
  return NextResponse.json({ ok: true, table });
}
