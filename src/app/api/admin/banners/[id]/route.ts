import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;
  const doc = await loadDoc();
  const b = doc.banners.find((x) => x.id === id);
  if (!b) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  if (typeof body.title === "string") b.title = body.title.trim().slice(0, 120);
  if (typeof body.subtitle === "string") b.subtitle = body.subtitle.slice(0, 200);
  if (typeof body.image === "string") b.image = body.image.slice(0, 500);
  if (typeof body.buttonText === "string") b.buttonText = body.buttonText.slice(0, 40);
  if (typeof body.buttonLink === "string") b.buttonLink = body.buttonLink.slice(0, 120);
  if (typeof body.active === "boolean") b.active = body.active;
  if (body.sortOrder !== undefined) b.sortOrder = Math.max(0, Math.floor(Number(body.sortOrder) || 0));
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const doc = await loadDoc();
  doc.banners = doc.banners.filter((b) => b.id !== id);
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
