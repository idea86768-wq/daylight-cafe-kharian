"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { useStore } from "./StoreProvider";
import { useCart, cartCount } from "@/store/cart";
import { useUi } from "@/store/ui";
import { SORT_OPTIONS, type SortKey } from "@/lib/types";

const NAV = [
  { label: "Banners & Offers", href: "#banners" },
  { label: "Categories", href: "#categories" },
  { label: "Popular Items", href: "#products" },
  { label: "Menu Book", href: "#menu" },
  { label: "Deals", href: "#offers" },
  { label: "About Us", href: "#about" },
  { label: "Find Us", href: "#contact" },
];

export default function TopBar() {
  const { settings, offers } = useStore();
  const count = cartCount(useCart((s) => s.lines));
  const search = useUi((s) => s.search);
  const setSearch = useUi((s) => s.setSearch);
  const sort = useUi((s) => s.sort);
  const setSort = useUi((s) => s.setSort);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const sideOpen = useUi((s) => s.sideOpen);
  const setSideOpen = useUi((s) => s.setSideOpen);
  const toast = useUi((s) => s.toast);

  const [bellOpen, setBellOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onBump = () => {
      setBump(true);
      window.setTimeout(() => setBump(false), 600);
    };
    window.addEventListener("dlc-bump", onBump);
    return () => window.removeEventListener("dlc-bump", onBump);
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setBellOpen(false);
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (href: string) => {
    setSideOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onSearch = (value: string) => {
    if (/^\s$/.test(search) || (search.length === 0 && value.length > 0)) {
      document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setSearch(value);
  };

  const closed = settings.cafeOpen === "0";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-sand/70 bg-cream/90 backdrop-blur-md">
        <div ref={wrapRef} className="mx-auto max-w-5xl px-3 pb-2.5 pt-2 sm:px-5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSideOpen(true)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-forest shadow-[inset_0_2px_0_#fff,0_3px_0_rgba(20,83,45,.12),0_8px_14px_-8px_rgba(20,83,45,.5)] transition active:translate-y-0.5"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M4 7h16M4 12h10M4 17h16" />
              </svg>
            </button>

            <button type="button" onClick={() => go("#banners")} className="min-w-0" aria-label="Daylight Cafe home">
              <span className="flex flex-col items-center">
                <Logo src={settings.logo} compact />
                <span className="hidden text-[0.7rem] font-semibold text-gold sm:block">
                  Hello, Food Lover! 👋 What are you craving?
                </span>
                <span className="text-[0.62rem] font-semibold text-gold sm:hidden">What are you craving?</span>
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  aria-label="What's new"
                  aria-expanded={bellOpen}
                  onClick={() => setBellOpen((v) => !v)}
                  className="relative grid h-11 w-11 place-items-center rounded-full bg-white text-forest shadow-[inset_0_2px_0_#fff,0_3px_0_rgba(20,83,45,.12),0_8px_14px_-8px_rgba(20,83,45,.5)] transition active:translate-y-0.5"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                    <path d="M10.3 21a2 2 0 0 0 3.4 0" />
                  </svg>
                  {offers.length > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                  )}
                </button>

                <AnimatePresence>
                  {bellOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-13 z-50 w-72 rounded-2xl bg-white p-3 shadow-[0_20px_40px_-18px_rgba(20,83,45,.55)] ring-1 ring-sand"
                    >
                      <p className="px-1 pb-1 font-display text-sm font-extrabold text-forest">What&apos;s new</p>
                      {closed && (
                        <p className="mb-1 rounded-xl bg-red-50 px-2 py-1.5 text-xs font-bold text-red-600">
                          We are currently closed. You can still browse.
                        </p>
                      )}
                      {offers.slice(0, 3).map((offer) => (
                        <button
                          key={offer.id}
                          type="button"
                          onClick={() => {
                            setBellOpen(false);
                            go("#offers");
                          }}
                          className="block w-full rounded-xl px-2 py-1.5 text-left text-xs font-semibold text-ink transition hover:bg-cream"
                        >
                          🎉 {offer.title} · <span className="text-gold">Rs {offer.newPrice}</span>
                        </button>
                      ))}
                      {offers.length === 0 && (
                        <p className="px-2 py-1 text-xs text-ink/60">No new offers right now.</p>
                      )}
                      <div className="mt-1 rounded-xl bg-cream px-2 py-1.5 text-[11px] font-semibold text-ink/70">
                        {settings.hours}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                id="cart-btn"
                type="button"
                aria-label={`Open bag, ${count} items`}
                onClick={() => setCartOpen(true)}
                className={`relative grid h-11 w-11 place-items-center rounded-full bg-white text-forest shadow-[inset_0_2px_0_#fff,0_3px_0_rgba(20,83,45,.12),0_8px_14px_-8px_rgba(20,83,45,.5)] transition active:translate-y-0.5 ${
                  bump ? "animate-bump" : ""
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 7h12l1 13H5L6 7Z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                </svg>
                {count > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-b from-gold-light to-gold px-1 font-display text-[11px] font-extrabold text-forest-dark ring-2 ring-cream">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <div className="relative flex-1">
              <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                value={search}
                onChange={(e) => onSearch(e.target.value)}
                aria-label="Search the menu"
                placeholder="Search pizza, burger, coffee…"
                className="h-11 w-full rounded-full border border-sand bg-sand/60 pl-10 pr-9 text-sm font-semibold text-ink shadow-[inset_0_2px_5px_rgba(120,80,20,.12)] outline-none transition placeholder:font-normal placeholder:text-ink/40 focus:border-leaf focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-ink/10 text-xs font-bold text-ink/60"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                aria-label="Sort and filter"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((v) => !v)}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-forest shadow-[inset_0_2px_0_#fff,0_3px_0_rgba(20,83,45,.12),0_8px_14px_-8px_rgba(20,83,45,.5)] transition active:translate-y-0.5"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M4 7h16M7 12h10M10 17h4" />
                </svg>
              </button>
              <AnimatePresence>
                {filterOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute right-0 top-14 z-50 w-52 rounded-2xl bg-white p-2 shadow-[0_20px_40px_-18px_rgba(20,83,45,.55)] ring-1 ring-sand"
                  >
                    <p className="px-2 py-1 text-[0.68rem] font-extrabold uppercase tracking-wider text-ink/45">Sort by</p>
                    {SORT_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setSort(option.value as SortKey);
                          setFilterOpen(false);
                          toast(`Sorted: ${option.label}`, "info");
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-bold transition hover:bg-cream ${
                          sort === option.value ? "bg-cream text-forest" : "text-ink/80"
                        }`}
                      >
                        {option.label}
                        {sort === option.value && <span className="text-leaf">✓</span>}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {sideOpen && (
          <>
            <motion.div
              key="side-backdrop"
              className="fixed inset-0 z-50 bg-forest-dark/45 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSideOpen(false)}
            />
            <motion.aside
              key="side"
              role="dialog"
              aria-label="Site menu"
              className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-cream p-5 shadow-[20px_0_50px_-20px_rgba(11,58,30,.7)]"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
            >
              <div className="flex items-start justify-between">
                <Logo src={settings.logo} />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setSideOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full bg-white font-bold text-ink/60 shadow-sm"
                >
                  ✕
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1">
                {NAV.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => go(item.href)}
                    className="rounded-xl px-3 py-2.5 text-left font-display text-[0.98rem] font-bold text-forest transition hover:bg-white"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="mt-auto space-y-2 pt-4">
                <a href={`tel:${settings.phone}`} className="btn3d w-full">
                  Call {settings.phone}
                </a>
                <a
                  href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent("Assalam o Alaikum! I'd like to ask about Daylight Cafe.")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-gold w-full"
                >
                  WhatsApp us
                </a>
                <p className="pt-1 text-center text-xs font-semibold text-ink/55">{settings.hours}</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
