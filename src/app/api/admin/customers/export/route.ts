import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const doc = await loadDoc();
  const seen = new Map<string, { name: string; phone: string; address: string | null; area: string | null }>();
  for (const o of doc.orders) if (!seen.has(o.phone)) seen.set(o.phone, { name: o.customer_name, phone: o.phone, address: o.address, area: o.area });
  const rows = [...seen.values()];
  const csv = ["name,phone,area,address", ...rows.map((r) => `${JSON.stringify(r.name)},${r.phone},${JSON.stringify(r.area ?? "")},${JSON.stringify(r.address ?? "")}`)].join("\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=customers.csv" } });
}
