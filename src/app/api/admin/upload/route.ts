import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const form = await request.formData();
  const file = form.get("file");
  const folder = String(form.get("folder") ?? "uploads").replace(/[^a-z0-9/_-]/gi, "").slice(0, 40) || "uploads";

  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "No file" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ ok: false, error: "Max 5 MB" }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ ok: false, error: "Use JPG, PNG, WEBP, GIF or AVIF" }, { status: 400 });

  const path = `${folder}/${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const sb = getSb();
  const { error } = await sb.storage.from("media").upload(path, bytes, { contentType: file.type, upsert: false });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const { data } = sb.storage.from("media").getPublicUrl(path);
  return NextResponse.json({ ok: true, url: data.publicUrl });
}
