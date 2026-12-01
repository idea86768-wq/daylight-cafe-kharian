import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;
  const doc = await loadDoc();
  const cat = doc.categories.find((c) => c.id === id);
  if (!cat) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  if (typeof body.name === "string") cat.name = body.name.trim().slice(0, 80);
  if (typeof body.slug === "string") cat.slug = body.slug.trim().slice(0, 80);
  if (typeof body.icon === "string") cat.icon = body.icon.slice(0, 8);
  if (typeof body.active === "boolean") cat.active = body.active;
  if (body.sortOrder !== undefined) cat.sortOrder = Math.max(0, Math.floor(Number(body.sortOrder) || 0));
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const doc = await loadDoc();
  doc.categories = doc.categories.filter((c) => c.id !== id);
  for (const p of doc.products) if (p.categoryId === id) p.categoryId = null;
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
