import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getAdmin } from "@/lib/auth";
import { put } from "@vercel/blob";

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

  const form = await request.formData();
  const file = form.get("file");
  const folder = String(form.get("folder") ?? "uploads").replace(/[^a-z0-9/_-]/gi, "").slice(0, 40) || "uploads";

  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "No file" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ ok: false, error: "Max 5 MB" }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ ok: false, error: "Use JPG, PNG, WEBP, GIF or AVIF" }, { status: 400 });

  const path = `${folder}/${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;
  const blob = await put(path, file, { access: "public", addRandomSuffix: false });
  return NextResponse.json({ ok: true, url: blob.url });
}
