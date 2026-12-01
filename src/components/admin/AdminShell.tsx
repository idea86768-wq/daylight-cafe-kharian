"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/orders", label: "Orders", icon: "🧾" },
  { href: "/admin/table-orders", label: "Table Orders", icon: "🪑" },
  { href: "/admin/tables", label: "Tables", icon: "🔲" },
  { href: "/admin/products", label: "Products", icon: "🍕" },
  { href: "/admin/categories", label: "Categories", icon: "🍽️" },
  { href: "/admin/banners", label: "Banners", icon: "🖼️" },
  { href: "/admin/offers", label: "Offers", icon: "🎁" },
  { href: "/admin/customers", label: "Customers", icon: "👥" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];

function beep() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [880, 1175, 880, 1175].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + index * 0.18;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      osc.start(start);
      osc.stop(start + 0.18);
    });
    window.setTimeout(() => void ctx.close(), 1200);
  } catch {
    /* audio is optional */
  }
}

export default function AdminShell({
  email,
  name,
  children,
}: {
  email: string;
  name: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(0);
  const [sound, setSound] = useState(true);
  const [alert, setAlert] = useState<string | null>(null);
  const lastOrder = useRef<string | null>(null);

  useEffect(() => {
    setSound(localStorage.getItem("dlc-admin-sound") !== "off");
  }, []);

  const poll = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders/poll", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        newCount?: number;
        latest?: { order_no: string; customer_name: string; total: number } | null;
      };
      setPending(data.newCount ?? 0);
      if (data.latest && data.latest.order_no !== lastOrder.current) {
        if (lastOrder.current !== null) {
          setAlert(`New order ${data.latest.order_no} – ${data.latest.customer_name} – Rs ${data.latest.total}`);
          if (sound) beep();
          window.dispatchEvent(new CustomEvent("dlc-new-order", { detail: data.latest }));
          window.setTimeout(() => setAlert(null), 6000);
        }
        lastOrder.current = data.latest.order_no;
      }
    } catch {
      /* offline – try again next tick */
    }
  }, [sound]);

  useEffect(() => {
    void poll();
    const timer = window.setInterval(poll, 8000);
    return () => window.clearInterval(timer);
  }, [poll]);

  const toggleSound = () => {
    setSound((value) => {
      localStorage.setItem("dlc-admin-sound", value ? "off" : "on");
      return !value;
    });
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-cream md:pl-64">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-sand bg-cream/95 px-3 backdrop-blur md:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-sm">
          ☰
        </button>
        <p className="font-display text-sm font-extrabold text-forest">Daylight Admin</p>
        <Link href="/" className="rounded-full bg-white px-3 py-1.5 text-[0.65rem] font-extrabold text-forest shadow-sm">
          Website ↗
        </Link>
      </header>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[linear-gradient(180deg,#14532d,#0b3a1e)] p-4 text-cream transition-transform md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-lg font-extrabold text-cream">Daylight Cafe</p>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.3em] text-gold-light">Admin panel</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="h-8 w-8 rounded-full bg-white/10 text-sm md:hidden">
            ✕
          </button>
        </div>

        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto pr-1">
          {NAV.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 font-display text-sm font-bold transition ${
                  active ? "bg-white/15 text-white shadow-inner" : "text-cream/70 hover:bg-white/10"
                }`}
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
                {item.href === "/admin/orders" && pending > 0 && (
                  <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[0.62rem] font-extrabold text-white">
                    {pending}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between text-[0.65rem] font-bold text-cream/50">
            <span className="truncate">{email}</span>
            <button type="button" onClick={toggleSound} className="rounded-full bg-white/10 px-2 py-1" aria-pressed={sound}>
              {sound ? "🔔 On" : "🔕 Off"}
            </button>
          </div>
          <button type="button" onClick={logout} className="w-full rounded-xl bg-white/10 px-3 py-2 font-display text-xs font-extrabold text-cream transition hover:bg-white/20">
            Log out
          </button>
          <p className="text-center text-[0.6rem] font-semibold text-cream/35">Signed in as {name}</p>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}

      {alert && (
        <div className="fixed bottom-4 left-1/2 z-50 w-[92%] max-w-sm -translate-x-1/2 rounded-2xl bg-forest px-4 py-3 text-center font-display text-xs font-extrabold text-cream shadow-2xl">
          🔔 {alert}
        </div>
      )}

      <main className="mx-auto max-w-5xl px-3 py-5 sm:px-5">{children}</main>
    </div>
  );
}
