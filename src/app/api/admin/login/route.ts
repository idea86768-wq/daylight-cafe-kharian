import { NextResponse } from "next/server";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { hashPassword, setAdminCookie, verifyPassword, type Admin } from "@/lib/auth";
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

  let body: { mode?: string; email?: string; password?: string; name?: string; setupKey?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 160);
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim().slice(0, 80) || "Admin";

  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "Email and password are required." }, { status: 400 });
  }

  if (!supabaseConfigured()) {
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

  try {
    const sb = getSb();
    const { count } = await sb.from("admins").select("id", { count: "exact", head: true });

    if ((count ?? 0) === 0) {
      if (body.mode !== "setup") {
        return NextResponse.json(
          { ok: false, error: "No admin exists yet. Use 'Create admin account'." },
          { status: 400 },
        );
      }
      const setupKey = process.env.ADMIN_SETUP_KEY;
      if (!setupKey || String(body.setupKey ?? "") !== setupKey) {
        return NextResponse.json({ ok: false, error: "Invalid setup key." }, { status: 403 });
      }
      if (password.length < 10) {
        return NextResponse.json({ ok: false, error: "Use a password of at least 10 characters." }, { status: 400 });
      }
      const { data, error } = await sb
        .from("admins")
        .insert({ email, name, password_hash: hashPassword(password) })
        .select("id,email,name")
        .single();
      if (error) throw new Error(error.message);
      const admin: Admin = { id: String(data.id), email: String(data.email), name: String(data.name) };
      await setAdminCookie(admin);
      return NextResponse.json({ ok: true });
    }

    const { data, error } = await sb
      .from("admins")
      .select("id,email,name,password_hash")
      .eq("email", email)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data || !verifyPassword(password, String(data.password_hash))) {
      return NextResponse.json({ ok: false, error: "Wrong email or password." }, { status: 401 });
    }
    const admin: Admin = { id: String(data.id), email: String(data.email), name: String(data.name) };
    await setAdminCookie(admin);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin login]", error);
    return NextResponse.json({ ok: false, error: "Could not sign in right now." }, { status: 500 });
  }
}
