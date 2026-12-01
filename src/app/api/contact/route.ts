import { NextResponse } from "next/server";
import { normalisePkPhone } from "@/lib/format";
import { rateLimit } from "@/lib/rate-limit";
import { loadDoc, saveDoc, genId } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (!(await rateLimit(`contact:${ip}`, 5, 600))) {
    return NextResponse.json({ ok: false, error: "Too many messages. Try again later." }, { status: 429 });
  }

  let body: { name?: string; phone?: string; message?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim().slice(0, 80);
  const phone = normalisePkPhone(String(body.phone ?? ""));
  const message = String(body.message ?? "").trim().slice(0, 1000);

  if (name.length < 2) return NextResponse.json({ ok: false, error: "Please enter your name." }, { status: 400 });
  if (!phone) return NextResponse.json({ ok: false, error: "Please enter a valid mobile number." }, { status: 400 });
  if (message.length < 2) return NextResponse.json({ ok: false, error: "Please write a message." }, { status: 400 });

  const doc = await loadDoc();
  doc.messages.push({ id: genId(), name, phone, message, read: false, created_at: new Date().toISOString() });
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
