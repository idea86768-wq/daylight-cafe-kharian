"use client";

import { useMemo, useRef, useState } from "react";
import { useStore } from "./StoreProvider";
import { useCart, cartCount, cartSubtotal } from "@/store/cart";
import { useUi } from "@/store/ui";
import { rs } from "@/lib/format";
import { addProductToBag } from "@/lib/cartActions";
import Logo from "./Logo";
import type { Category, Product } from "@/lib/types";

type Page =
  | { kind: "cover" }
  | { kind: "items"; category: Category; items: Product[]; part: number; parts: number }
  | { kind: "end" };

export default function MenuBook() {
  const { products, categories, settings } = useStore();
  const lines = useCart((s) => s.lines);
  const inc = useCart((s) => s.inc);
  const dec = useCart((s) => s.dec);
  const setCheckoutOpen = useUi((s) => s.setCheckoutOpen);
  const [page, setPage] = useState(0);
  const touchX = useRef<number | null>(null);

  const pages = useMemo<Page[]>(() => {
    const result: Page[] = [{ kind: "cover" }];
    for (const category of categories) {
      const items = products
        .filter((p) => p.active && p.categoryId === category.id)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      if (!items.length) continue;
      const chunks: Product[][] = [];
      for (let i = 0; i < items.length; i += 4) chunks.push(items.slice(i, i + 4));
      chunks.forEach((chunk, part) =>
        result.push({ kind: "items", category, items: chunk, part, parts: chunks.length }),
      );
    }
    result.push({ kind: "end" });
    return result;
  }, [categories, products]);

  const current = Math.min(page, pages.length - 1);
  const count = cartCount(lines);

  const go = (next: number) => setPage(Math.max(0, Math.min(pages.length - 1, next)));
  const jumpToCategory = (id: string) => {
    const index = pages.findIndex((p) => p.kind === "items" && p.category.id === id);
    if (index >= 0) go(index);
  };

  return (
    <section id="menu" className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-10 sm:px-5" aria-labelledby="menu-heading">
      <div className="mb-3 text-center">
        <h2 id="menu-heading" className="section-title">
          Our Menu Book 📖
        </h2>
        <p className="text-xs font-semibold text-ink/50">Flip through the pages & tap + to add to your bag</p>
      </div>

      <div className="no-scrollbar -mx-3 mb-4 flex gap-2 overflow-x-auto px-3 py-1 sm:mx-0 sm:justify-center sm:px-0">
        {categories.map((cat) => {
          const active = pages[current]?.kind === "items" && pages[current].category.id === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => jumpToCategory(cat.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 font-display text-xs font-extrabold transition ${
                active
                  ? "bg-forest text-cream shadow-[0_3px_0_#0b3a1e]"
                  : "bg-white text-forest/80 ring-1 ring-sand hover:bg-sand/60"
              }`}
            >
              <span aria-hidden className="mr-1">
                {cat.icon.startsWith("/") || cat.icon.startsWith("http") ? "🍽️" : cat.icon}
              </span>
              {cat.name}
            </button>
          );
        })}
      </div>

      <div className="book-scene mx-auto w-full max-w-[460px]">
        <div
          className="book-stack relative h-[610px] w-full sm:h-[640px]"
          onTouchStart={(e) => {
            touchX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const delta = (e.changedTouches[0]?.clientX ?? 0) - touchX.current;
            if (Math.abs(delta) > 60) go(current + (delta < 0 ? 1 : -1));
            touchX.current = null;
          }}
        >
          <div className="book absolute inset-0">
            {pages.map((p, i) => {
              const flipped = i < current;
              return (
                <article
                  key={i}
                  className={`book-page ${flipped ? "flipped" : ""}`}
                  style={{ zIndex: flipped ? i + 1 : pages.length - i }}
                  aria-hidden={i !== current}
                >
                  <div className="page-shade" />
                  {p.kind === "cover" && <Cover settings={settings} onOpen={() => go(1)} />}
                  {p.kind === "items" && (
                    <div className="flex h-full flex-col p-5 sm:p-6">
                      <header className="mb-2 flex items-baseline justify-between border-b border-gold/25 pb-2">
                        <h3 className="font-display text-lg font-extrabold text-forest">
                          <span aria-hidden className="mr-1">
                            {p.category.icon}
                          </span>
                          {p.category.name}
                        </h3>
                        <span className="text-[0.62rem] font-bold uppercase tracking-wider text-gold">
                          Page {p.part + 1} of {p.parts}
                        </span>
                      </header>
                      <ul className="flex flex-1 flex-col divide-y divide-gold/15">
                        {p.items.map((product) => {
                          const line = lines.find((l) => l.kind === "product" && l.id === product.id);
                          return (
                            <li key={product.id} className="py-2.5">
                              <div className="flex items-start gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="font-display text-[0.95rem] font-extrabold leading-tight text-forest">
                                    {product.name}
                                  </p>
                                  <p className="line-clamp-2 text-[0.66rem] font-semibold leading-snug text-ink/55">
                                    {product.description}
                                  </p>
                                  <p className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
                                    <span className="font-display text-[0.85rem] font-extrabold text-gold">
                                      {product.sizes[0] ? `${product.sizes[0].name} · ` : ""}
                                      {rs(product.sizes[0]?.price ?? product.price)}
                                    </span>
                                    {product.oldPrice && (
                                      <span className="text-[0.6rem] font-bold text-ink/35 line-through">
                                        {rs(product.oldPrice)}
                                      </span>
                                    )}
                                    {(product.sizes.length > 1 || product.addons.length > 0) && (
                                      <button
                                        type="button"
                                        onClick={() => useUi.getState().openSheet(product)}
                                        className="text-[0.6rem] font-bold text-forest/60 underline decoration-gold/60"
                                      >
                                        sizes / add-ons
                                      </button>
                                    )}
                                  </p>
                                </div>
                                {line ? (
                                  <div className="flex shrink-0 items-center gap-1 rounded-full bg-forest px-1 py-1 text-cream">
                                    <button
                                      type="button"
                                      aria-label={`Remove one ${product.name}`}
                                      onClick={() => dec(line.key)}
                                      className="grid h-6 w-6 place-items-center rounded-full bg-white/15 font-bold"
                                    >
                                      −
                                    </button>
                                    <span className="min-w-4 text-center font-display text-xs font-extrabold">{line.qty}</span>
                                    <button
                                      type="button"
                                      aria-label={`Add one ${product.name}`}
                                      onClick={() => inc(line.key)}
                                      className="grid h-6 w-6 place-items-center rounded-full bg-white/15 font-bold"
                                    >
                                      +
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    aria-label={`Add ${product.name} to bag`}
                                    onClick={(e) => addProductToBag(product, { from: e.currentTarget })}
                                    className="btn3d h-8 w-8 shrink-0 !p-0 text-lg"
                                  >
                                    +
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                      <footer className="pt-1 text-center text-[0.55rem] font-bold uppercase tracking-[0.2em] text-gold/70">
                        Daylight Cafe · Kharian
                      </footer>
                    </div>
                  )}
                  {p.kind === "end" && (
                    <div className="flex h-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_20%,#fffdf5,#f6ecd8)] p-6 text-center">
                      <span className="text-5xl" aria-hidden>
                        ☕
                      </span>
                      <h3 className="font-display text-2xl font-extrabold text-forest">Thank you!</h3>
                      <p className="max-w-[16rem] text-sm font-bold text-ink/60">
                        Good Food, Great Mood. Open daily till 3:30 AM.
                      </p>
                      <div className="mt-2 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" })}
                          className="btn-gold px-4 py-2 text-sm"
                        >
                          See today&apos;s deals
                        </button>
                        <button type="button" onClick={() => go(0)} className="text-xs font-extrabold text-forest/60 underline">
                          Back to cover
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(current - 1)}
          disabled={current === 0}
          aria-label="Previous page"
          className="btn3d h-11 w-11 !p-0 text-lg"
        >
          ‹
        </button>
        <span className="min-w-24 text-center font-display text-xs font-extrabold text-forest/70">
          Page {current + 1} / {pages.length}
        </span>
        <button
          type="button"
          onClick={() => go(current + 1)}
          disabled={current === pages.length - 1}
          aria-label="Next page"
          className="btn3d h-11 w-11 !p-0 text-lg"
        >
          ›
        </button>
      </div>

      {count > 0 && (
        <div className="sticky bottom-3 z-20 mx-auto mt-3 w-full max-w-[460px]">
          <button type="button" onClick={() => setCheckoutOpen(true)} className="btn3d w-full py-3.5 text-sm sm:text-base">
            ORDER NOW ({count} {count === 1 ? "item" : "items"} • {rs(cartSubtotal(lines))})
          </button>
        </div>
      )}
    </section>
  );
}

function Cover({
  settings,
  onOpen,
}: {
  settings: Record<string, string>;
  onOpen: () => void;
}) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-4 rounded-r-[20px] bg-[linear-gradient(160deg,#1f5a2b,#14532d_45%,#0b3a1e)] p-8 text-center">
      <div className="pointer-events-none absolute inset-3 rounded-r-[14px] border border-gold-light/40" />
      <div className="pointer-events-none absolute inset-5 rounded-r-[10px] border border-gold-light/20" />
      <Logo light src={settings.logo} />
      <h3 className="font-display text-6xl font-extrabold tracking-tight text-gold-light drop-shadow-[0_4px_0_rgba(0,0,0,.25)]">
        MENU
      </h3>
      <p className="text-xs font-bold uppercase tracking-[0.35em] text-cream/80">Good Food, Great Mood</p>
      <button type="button" onClick={onOpen} className="btn-gold mt-3 px-5 py-2.5 text-sm">
        Open the book →
      </button>
      <p className="mt-auto pt-6 text-[0.6rem] font-bold uppercase tracking-[0.25em] text-gold-light/70">
        Kharian · Since 2024
      </p>
    </div>
  );
}
