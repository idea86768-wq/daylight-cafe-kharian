import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc, genId } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;
  const doc = await loadDoc();
  const o = doc.offers.find((x) => x.id === id);
  if (!o) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  if (typeof body.title === "string") o.title = body.title.trim().slice(0, 120);
  if (typeof body.description === "string") o.description = body.description.slice(0, 500);
  if (typeof body.image === "string") o.image = body.image.slice(0, 500);
  if (body.oldPrice !== undefined) o.oldPrice = body.oldPrice ? Math.floor(Number(body.oldPrice)) : null;
  if (body.newPrice !== undefined) o.newPrice = Math.max(0, Math.floor(Number(body.newPrice) || 0));
  if (typeof body.validLabel === "string") o.validLabel = body.validLabel.slice(0, 80);
  if (body.validUntil !== undefined) o.validUntil = body.validUntil ? String(body.validUntil) : null;
  if (typeof body.active === "boolean") o.active = body.active;
  if (body.sortOrder !== undefined) o.sortOrder = Math.max(0, Math.floor(Number(body.sortOrder) || 0));
  if (Array.isArray(body.items)) {
    o.items = body.items.map((it: unknown) => {
      const x = (it ?? {}) as Record<string, unknown>;
      return { id: genId(), name: String(x.name ?? "").slice(0, 120), qty: Math.max(1, Math.floor(Number(x.qty) || 1)) };
    });
  }
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const doc = await loadDoc();
  doc.offers = doc.offers.filter((o) => o.id !== id);
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
