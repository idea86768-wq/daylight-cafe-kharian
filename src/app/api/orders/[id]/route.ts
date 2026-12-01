import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc, saveDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const doc = await loadDoc();
  const order = doc.orders.find((o) => o.id === id);
  if (!order) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  if (typeof body.status === "string") order.status = body.status;
  await saveDoc(doc);
  return NextResponse.json({ ok: true });
}
