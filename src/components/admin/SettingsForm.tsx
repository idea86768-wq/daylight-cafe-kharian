"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const FIELDS: { key: string; label: string; type?: string; hint?: string }[] = [
  { key: "cafeOpen", label: "Cafe open (1 = accepting orders)" },
  { key: "deliveryOn", label: "Delivery available (1 = yes)" },
  { key: "deliveryFee", label: "Delivery fee (Rs)" },
  { key: "minOrder", label: "Minimum delivery order (Rs)" },
  { key: "phone", label: "Phone" },
  { key: "whatsapp", label: "WhatsApp number (92…)" },
  { key: "hours", label: "Opening hours text" },
  { key: "address", label: "Address" },
  { key: "rating", label: "Google rating" },
  { key: "reviewCount", label: "Google review count" },
  { key: "priceRange", label: "Price range" },
  { key: "instagram", label: "Instagram URL" },
  { key: "facebook", label: "Facebook URL" },
  { key: "jazzcashNumber", label: "JazzCash number" },
  { key: "easypaisaNumber", label: "Easypaisa number" },
  { key: "paymentAccountName", label: "Payment account name" },
  { key: "logo", label: "Logo URL" },
];

export default function SettingsForm({
  initial,
  demo,
}: {
  initial: Record<string, string>;
  demo: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const save = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (demo) throw new Error("Connect Supabase to save settings.");
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: values }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Could not save");
      setMessage("Saved. The storefront will show the new values on the next load.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File) => {
    setBusy(true);
    setError("");
    try {
      if (demo) throw new Error("Connect Supabase to upload images.");
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "brand");
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.ok || !data.url) throw new Error(data.error ?? "Upload failed");
      setValues((current) => ({ ...current, logo: data.url as string }));
      setMessage("Logo uploaded — press Save to apply.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-forest">Settings</h1>
        <button type="button" onClick={save} disabled={busy} className="btn3d px-3 py-2 text-xs">
          {busy ? "Saving…" : "Save changes"}
        </button>
      </div>

      {demo && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
          Demo mode — changes cannot be saved until Supabase is connected.
        </p>
      )}
      {message && <p className="rounded-xl bg-green-50 px-3 py-2 text-xs font-bold text-green-700">{message}</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">{error}</p>}

      <div className="card3d p-4">
        <p className="label">Logo</p>
        <div className="flex items-center gap-3">
          {values.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={values.logo} alt="Logo preview" className="h-14 w-auto max-w-40 rounded-xl object-contain ring-1 ring-sand" />
          ) : (
            <span className="grid h-14 w-14 place-items-center rounded-xl bg-cream text-2xl ring-1 ring-sand">☕</span>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
          />
          <button type="button" onClick={() => fileRef.current?.click()} className="rounded-full bg-cream px-3 py-1.5 text-xs font-extrabold text-forest ring-1 ring-sand">
            Upload logo
          </button>
        </div>
      </div>

      <div className="card3d grid gap-3 p-4 sm:grid-cols-2">
        {FIELDS.filter((field) => field.key !== "logo").map((field) => (
          <label key={field.key} className="block">
            <span className="label">{field.label}</span>
            <input
              value={values[field.key] ?? ""}
              onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
              className="input"
            />
          </label>
        ))}
      </div>

      <div className="flex justify-end">
        <button type="button" onClick={save} disabled={busy} className="btn3d px-4 py-2 text-sm">
          {busy ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
