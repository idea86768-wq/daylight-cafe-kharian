import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const url = new URL(request.url);
  const since = url.searchParams.get("since");
  const doc = await loadDoc();
  const newOrders = since ? doc.orders.filter((o) => o.created_at > since) : doc.orders;
  return NextResponse.json({ ok: true, orders: newOrders, count: newOrders.length });
}
