"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm({
  setupPossible,
  database,
}: {
  setupPossible: boolean;
  database: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "setup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, email, password, name, setupKey }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Login failed");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl bg-cream p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,.8)]">
      {!database && (
        <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-[0.7rem] font-bold text-amber-700">
          Supabase is not configured. Admin sign-in uses the ADMIN_EMAIL / ADMIN_PASSWORD
          environment variables only.
        </p>
      )}

      <form onSubmit={submit} className="space-y-3">
        {mode === "setup" && (
          <label className="block">
            <span className="label">Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Cafe owner" />
          </label>
        )}
        <label className="block">
          <span className="label">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            autoComplete="username"
            placeholder="owner@daylightcafe.pk"
          />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input
            type="password"
            required
            minLength={mode === "setup" ? 10 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            autoComplete={mode === "setup" ? "new-password" : "current-password"}
            placeholder="••••••••"
          />
        </label>
        {mode === "setup" && (
          <label className="block">
            <span className="label">Setup key (ADMIN_SETUP_KEY)</span>
            <input
              value={setupKey}
              onChange={(e) => setSetupKey(e.target.value)}
              className="input"
              placeholder="Paste the setup key"
            />
          </label>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn3d w-full py-2.5 text-sm">
          {busy ? "Please wait…" : mode === "setup" ? "Create admin account" : "Sign in"}
        </button>
      </form>

      {setupPossible && (
        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "setup" : "login")}
          className="mt-3 w-full text-center text-[0.7rem] font-extrabold text-forest/60 underline"
        >
          {mode === "login" ? "Create admin account" : "Back to sign in"}
        </button>
      )}
    </div>
  );
}
