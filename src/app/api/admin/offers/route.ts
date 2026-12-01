import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc, genId } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const doc = await loadDoc();
  const offers = [...doc.offers].sort((a, b) => a.sortOrder - b.sortOrder);
  return NextResponse.json({ ok: true, offers });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const body = (await request.json()) as Record<string, unknown>;
  const title = String(body.title ?? "").trim().slice(0, 120);
  if (title.length < 2) return NextResponse.json({ ok: false, error: "Title required" }, { status: 400 });
  const doc = await loadDoc();
  const itemsRaw = Array.isArray(body.items) ? body.items : [];
  const offer = {
    id: genId(),
    title,
    description: String(body.description ?? "").slice(0, 500),
    image: String(body.image ?? "").slice(0, 500),
    oldPrice: body.oldPrice ? Math.floor(Number(body.oldPrice)) : null,
    newPrice: Math.max(0, Math.floor(Number(body.newPrice) || 0)),
    validLabel: String(body.validLabel ?? "").slice(0, 80),
    validUntil: body.validUntil ? String(body.validUntil) : null,
    active: body.active !== false,
    sortOrder: Math.max(0, Math.floor(Number(body.sortOrder) || doc.offers.length)),
    items: itemsRaw.map((it: unknown, i: number) => {
      const o = (it ?? {}) as Record<string, unknown>;
      return { id: genId(), name: String(o.name ?? "").slice(0, 120), qty: Math.max(1, Math.floor(Number(o.qty) || 1)) };
    }),
  };
  doc.offers.push(offer);
  await saveDoc(doc);
  return NextResponse.json({ ok: true, id: offer.id });
}
