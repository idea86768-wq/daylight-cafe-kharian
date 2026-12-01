import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc, genId } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const doc = await loadDoc();
  const categories = [...doc.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  return NextResponse.json({ ok: true, categories });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const body = (await request.json()) as Record<string, unknown>;
  const name = String(body.name ?? "").trim().slice(0, 80);
  if (name.length < 2) return NextResponse.json({ ok: false, error: "Name required" }, { status: 400 });
  const doc = await loadDoc();
  const slug = String(body.slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")).slice(0, 80);
  const cat = { id: genId(), name, slug, icon: String(body.icon ?? "🍽️"), sortOrder: Math.max(0, Math.floor(Number(body.sortOrder) || doc.categories.length)), active: body.active !== false };
  doc.categories.push(cat);
  await saveDoc(doc);
  return NextResponse.json({ ok: true, id: cat.id });
}
