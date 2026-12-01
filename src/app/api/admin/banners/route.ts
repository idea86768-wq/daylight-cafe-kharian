import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc, genId } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const doc = await loadDoc();
  const banners = [...doc.banners].sort((a, b) => a.sortOrder - b.sortOrder);
  return NextResponse.json({ ok: true, banners });
}

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const body = (await request.json()) as Record<string, unknown>;
  const title = String(body.title ?? "").trim().slice(0, 120);
  if (title.length < 2) return NextResponse.json({ ok: false, error: "Title required" }, { status: 400 });
  const doc = await loadDoc();
  const banner = {
    id: genId(),
    title,
    subtitle: String(body.subtitle ?? "").slice(0, 200),
    image: String(body.image ?? "").slice(0, 500),
    buttonText: String(body.buttonText ?? "Order Now").slice(0, 40),
    buttonLink: String(body.buttonLink ?? "#menu").slice(0, 120),
    active: body.active !== false,
    sortOrder: Math.max(0, Math.floor(Number(body.sortOrder) || doc.banners.length)),
  };
  doc.banners.push(banner);
  await saveDoc(doc);
  return NextResponse.json({ ok: true, id: banner.id });
}
