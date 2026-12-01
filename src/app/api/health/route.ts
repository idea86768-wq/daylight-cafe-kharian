import { NextResponse } from "next/server";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const doc = await loadDoc();
    return NextResponse.json({ ok: true, store: "vercel-blob", seeded: doc.seeded, orders: doc.orders.length });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
