import { NextResponse } from "next/server";
import { setAdminCookie, type Admin } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (!(await rateLimit(`admin-login:${ip}`, 5, 600))) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Try again in 10 minutes." }, { status: 429 });
  }

  let body: { email?: string; password?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 160);
  const password = String(body.password ?? "");

  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "Email and password are required." }, { status: 400 });
  }

  const demoEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const demoPassword = process.env.ADMIN_PASSWORD;
  if (!demoEmail || !demoPassword) {
    return NextResponse.json(
      { ok: false, error: "Admin is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD." },
      { status: 503 },
    );
  }
  if (email !== demoEmail || password !== demoPassword) {
    return NextResponse.json({ ok: false, error: "Wrong email or password." }, { status: 401 });
  }
  const admin: Admin = { id: "env-admin", email: demoEmail, name: "Cafe Admin" };
  await setAdminCookie(admin);
  return NextResponse.json({ ok: true });
}
