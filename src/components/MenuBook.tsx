"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { useStore } from "./StoreProvider";
import { useCart, cartCount, cartSubtotal } from "@/store/cart";
import { useUi } from "@/store/ui";
import { rs } from "@/lib/format";
import { addProductToBag } from "@/lib/cartActions";
import Logo from "./Logo";
import type { Category, Product } from "@/lib/types";

type Leaf =
  | { kind: "index" }
  | { kind: "items"; category: Category; items: Product[]; part: number; parts: number }
  | { kind: "end" };

type Spread = { left: Leaf | null; right: Leaf | null };

const PER_PAGE = 4;

export default function MenuBook() {
  const { products, categories, settings } = useStore();
  const lines = useCart((s) => s.lines);
  const inc = useCart((s) => s.inc);
  const dec = useCart((s) => s.dec);
  const setCheckoutOpen = useUi((s) => s.setCheckoutOpen);
  const reduce = useReducedMotion();

  const [opened, setOpened] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const dir = useRef(1);
  const touchX = useRef<number | null>(null);

  const leaves = useMemo<Leaf[]>(() => {
    const result: Leaf[] = [{ kind: "index" }];
    for (const category of categories) {
      const items = products
        .filter((p) => p.active && p.categoryId === category.id)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      if (!items.length) continue;
      const chunks: Product[][] = [];
      for (let i = 0; i < items.length; i += PER_PAGE) chunks.push(items.slice(i, i + PER_PAGE));
      chunks.forEach((chunk, part) =>
        result.push({ kind: "items", category, items: chunk, part, parts: chunks.length }),
      );
    }
    result.push({ kind: "end" });
    return result;
  }, [categories, products]);

  const spreads = useMemo<Spread[]>(() => {
    const result: Spread[] = [];
    for (let i = 0; i < leaves.length; i += 2) {
      result.push({ left: leaves[i] ?? null, right: leaves[i + 1] ?? null });
    }
    return result;
  }, [leaves]);

  const current = Math.min(spreadIndex, spreads.length - 1);
  const spread = spreads[current];
  const count = cartCount(lines);
  const pageOf = (leaf: Leaf) => leaves.indexOf(leaf) + 1;
  const contents = leaves.flatMap((leaf, i) =>
    leaf.kind === "items" && leaf.part === 0
      ? [{ id: leaf.category.id, name: leaf.category.name, icon: leaf.category.icon, page: i + 1 }]
      : [],
  );

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(spreads.length - 1, next));
    dir.current = clamped >= current ? 1 : -1;
    setSpreadIndex(clamped);
  };

  const jumpToCategory = (id: string) => {
    const index = leaves.findIndex((l) => l.kind === "items" && l.category.id === id);
    if (index < 0) return;
    dir.current = Math.floor(index / 2) >= current ? 1 : -1;
    setSpreadIndex(Math.floor(index / 2));
  };

  const openBook = () => {
    dir.current = 1;
    setOpened(true);
    setSpreadIndex(0);
  };

  const turn = {
    initial: (d: number) =>
      reduce
        ? { opacity: 0 }
        : { opacity: 0, rotateY: d > 0 ? 26 : -26, x: d > 0 ? 36 : -36 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, rotateY: 0, x: 0 },
    exit: (d: number) =>
      reduce
        ? { opacity: 0 }
        : { opacity: 0, rotateY: d > 0 ? -26 : 26, x: d > 0 ? -36 : 36 },
  };

  return (
    <section id="menu" className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-10 sm:px-5" aria-labelledby="menu-heading">
      <div className="mb-3 text-center">
        <h2 id="menu-heading" className="section-title">
          Our Menu Book 📖
        </h2>
        <p className="text-xs font-semibold text-ink/50">Turn the pages & tap + to add to your bag</p>
      </div>

      <div className="no-scrollbar -mx-3 mb-4 flex gap-2 overflow-x-auto px-3 py-1 sm:mx-0 sm:justify-center sm:px-0">
        {categories.map((cat) => {
          const active =
            opened && spread?.left?.kind === "items" && spread.left.category.id === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                if (!opened) openBook();
                jumpToCategory(cat.id);
              }}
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

      <div className="book-scene mx-auto w-full max-w-[560px]">
        {!opened ? (
          <div className="mx-auto w-full max-w-[340px]">
            <button type="button" onClick={openBook} className="book-cover-open block w-full text-left">
              <div className="book-cover relative flex h-[460px] flex-col items-center justify-center gap-4 rounded-[12px_18px_18px_12px] px-7 text-center">
                <span className="pointer-events-none absolute inset-3 rounded-[10px] border border-gold-light/40" />
                <span className="pointer-events-none absolute inset-5 rounded-[8px] border border-gold-light/20" />
                <span className="pointer-events-none absolute inset-y-0 left-2 w-2 rounded-full bg-black/25 blur-[2px]" />
                <Logo light src={settings.logo} />
                <h3 className="font-display text-6xl font-extrabold tracking-tight text-gold-light drop-shadow-[0_4px_0_rgba(0,0,0,.25)]">
                  MENU
                </h3>
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.35em] text-cream/80">
                  Good Food, Great Mood
                </p>
                <span className="btn-gold mt-4 px-5 py-2.5 text-sm">Open the book →</span>
                <p className="mt-auto pt-6 text-[0.6rem] font-bold uppercase tracking-[0.25em] text-gold-light/70">
                  Kharian · Since 2024
                </p>
              </div>
            </button>
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait" initial={false} custom={dir.current}>
              <motion.div
                key={current}
                custom={dir.current}
                variants={turn}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: reduce ? 0.15 : 0.42, ease: [0.4, 0, 0.2, 1] }}
                className="book-spread h-[560px] sm:h-[620px]"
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
                <LeafView
                  side="left"
                  leaf={spread?.left ?? null}
                  page={spread?.left ? pageOf(spread.left) : null}
                  settings={settings}
                  contents={contents}
                  onJump={jumpToCategory}
                  onOpenDeals={() => document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" })}
                  onRestart={() => go(0)}
                  lines={lines}
                  inc={inc}
                  dec={dec}
                />
                <LeafView
                  side="right"
                  leaf={spread?.right ?? null}
                  page={spread?.right ? pageOf(spread.right) : null}
                  settings={settings}
                  contents={contents}
                  onJump={jumpToCategory}
                  onOpenDeals={() => document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" })}
                  onRestart={() => go(0)}
                  lines={lines}
                  inc={inc}
                  dec={dec}
                />
                <span className="book-spine" aria-hidden />
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex items-center justify-center gap-4">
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
                Pages {current * 2 + 1}–{Math.min(current * 2 + 2, leaves.length)} / {leaves.length}
              </span>
              <button
                type="button"
                onClick={() => go(current + 1)}
                disabled={current === spreads.length - 1}
                aria-label="Next page"
                className="btn3d h-11 w-11 !p-0 text-lg"
              >
                ›
              </button>
            </div>
            <div className="mt-1 text-center">
              <button
                type="button"
                onClick={() => setOpened(false)}
                className="text-[0.68rem] font-extrabold text-forest/50 underline decoration-gold/50"
              >
                Close the book
              </button>
            </div>
          </>
        )}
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

type LeafViewProps = {
  side: "left" | "right";
  leaf: Leaf | null;
  page: number | null;
  settings: Record<string, string>;
  contents: { id: string; name: string; icon: string; page: number }[];
  onJump: (id: string) => void;
  onOpenDeals: () => void;
  onRestart: () => void;
  lines: ReturnType<typeof useCart.getState>["lines"];
  inc: (key: string) => void;
  dec: (key: string) => void;
};

function LeafView({ side, leaf, page, settings, contents, onJump, onOpenDeals, onRestart, lines, inc, dec }: LeafViewProps) {
  return (
    <div className={`book-page ${side}`}>
      {leaf?.kind === "items" && <ItemsPage leaf={leaf} lines={lines} inc={inc} dec={dec} />}
      {leaf?.kind === "index" && <IndexPage contents={contents} onJump={onJump} />}
      {leaf?.kind === "end" && <EndPage onOpenDeals={onOpenDeals} onRestart={onRestart} />}
      {!leaf && (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
          <span className="text-3xl" aria-hidden>
            ☕
          </span>
          <p className="text-xs font-bold text-ink/40">The end of the menu</p>
        </div>
      )}
      {page !== null && (
        <span
          className={`pointer-events-none absolute bottom-2 font-display text-[0.6rem] font-extrabold text-gold/70 ${
            side === "left" ? "left-4" : "right-4"
          }`}
        >
          {page}
        </span>
      )}
      {side === "right" && (
        <span aria-hidden className="pointer-events-none absolute -right-px bottom-0 h-8 w-8 rounded-bl-[999px] bg-[linear-gradient(225deg,#e6d7b9,transparent_62%)]" />
      )}
    </div>
  );
}

function ItemsPage({
  leaf,
  lines,
  inc,
  dec,
}: {
  leaf: Extract<Leaf, { kind: "items" }>;
  lines: LeafViewProps["lines"];
  inc: (key: string) => void;
  dec: (key: string) => void;
}) {
  return (
    <div className="flex h-full flex-col px-3 pb-6 pt-4 sm:px-5 sm:pt-5">
      <header className="mb-1.5 flex items-baseline justify-between gap-2 border-b border-gold/25 pb-1.5">
        <h3 className="truncate font-display text-[0.88rem] font-extrabold text-forest sm:text-[1.05rem]">
          <span aria-hidden className="mr-1">
            {leaf.category.icon}
          </span>
          {leaf.category.name}
        </h3>
        <span className="shrink-0 text-[0.5rem] font-bold uppercase tracking-wider text-gold sm:text-[0.58rem]">
          {leaf.part + 1}/{leaf.parts}
        </span>
      </header>
      <ul className="flex flex-1 flex-col divide-y divide-gold/15">
        {leaf.items.map((product) => {
          const line = lines.find((l) => l.kind === "product" && l.id === product.id);
          const price = product.sizes[0]?.price ?? product.price;
          return (
            <li key={product.id} className="py-1.5 sm:py-2.5">
              <div className="flex items-start gap-1.5 sm:gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[0.76rem] font-extrabold leading-tight text-forest sm:text-[0.92rem]">
                    {product.name}
                  </p>
                  <p className="mt-0.5 hidden text-[0.62rem] font-semibold leading-snug text-ink/55 sm:line-clamp-2 sm:block">
                    {product.description}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-baseline gap-1">
                    <span className="font-display text-[0.72rem] font-extrabold text-gold sm:text-[0.84rem]">
                      {product.sizes[0] ? `${product.sizes[0].name} · ` : ""}
                      {rs(price)}
                    </span>
                    {product.oldPrice && (
                      <span className="text-[0.55rem] font-bold text-ink/35 line-through">{rs(product.oldPrice)}</span>
                    )}
                    {(product.sizes.length > 1 || product.addons.length > 0) && (
                      <button
                        type="button"
                        onClick={() => useUi.getState().openSheet(product)}
                        className="text-[0.55rem] font-bold text-forest/60 underline decoration-gold/60"
                      >
                        sizes
                      </button>
                    )}
                  </p>
                </div>
                {line ? (
                  <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-forest p-0.5 text-cream sm:gap-1 sm:p-1">
                    <button
                      type="button"
                      aria-label={`Remove one ${product.name}`}
                      onClick={() => dec(line.key)}
                      className="grid h-5 w-5 place-items-center rounded-full bg-white/15 text-xs font-bold sm:h-6 sm:w-6 sm:text-sm"
                    >
                      −
                    </button>
                    <span className="min-w-3 text-center font-display text-[0.65rem] font-extrabold sm:min-w-4 sm:text-xs">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add one ${product.name}`}
                      onClick={() => inc(line.key)}
                      className="grid h-5 w-5 place-items-center rounded-full bg-white/15 text-xs font-bold sm:h-6 sm:w-6 sm:text-sm"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`Add ${product.name} to bag`}
                    onClick={(e) => addProductToBag(product, { from: e.currentTarget })}
                    className="btn3d h-6 w-6 shrink-0 !p-0 text-sm sm:h-8 sm:w-8 sm:text-lg"
                  >
                    +
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="pt-1 text-center text-[0.5rem] font-bold uppercase tracking-[0.18em] text-gold/70">
        Daylight Cafe · Kharian
      </p>
    </div>
  );
}

function IndexPage({
  contents,
  onJump,
}: {
  contents: { id: string; name: string; icon: string; page: number }[];
  onJump: (id: string) => void;
}) {
  return (
    <div className="flex h-full flex-col gap-2.5 p-3.5 pb-7 sm:gap-4 sm:p-7">
      <h3 className="border-b border-gold/25 pb-2 font-display text-[0.95rem] font-extrabold text-forest sm:text-lg">
        Inside this book
      </h3>
      <p className="text-[0.62rem] font-semibold leading-snug text-ink/55 sm:text-xs">
        Fresh from our kitchen, page by page. Tap a section to jump straight to it.
      </p>
      <p className="mt-0.5 text-[0.52rem] font-bold uppercase tracking-[0.2em] text-gold sm:text-[0.55rem]">
        Contents
      </p>
      <ul className="flex flex-col gap-1 sm:gap-1.5">
        {contents.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => onJump(entry.id)}
              className="flex w-full items-baseline gap-1 text-left text-[0.68rem] font-bold text-forest/80 hover:text-forest sm:text-[0.8rem]"
            >
              <span aria-hidden className="shrink-0">
                {entry.icon.startsWith("/") || entry.icon.startsWith("http") ? "🍽️" : entry.icon}
              </span>
              <span className="truncate">{entry.name}</span>
              <span aria-hidden className="min-w-3 flex-1 translate-y-[-2px] border-b border-dotted border-gold/50" />
              <span className="shrink-0 font-display text-[0.62rem] font-extrabold text-gold sm:text-[0.7rem]">
                {entry.page}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-auto rounded-xl bg-sand/50 p-3 ring-1 ring-gold/20">
        <p className="font-display text-[0.7rem] font-extrabold text-forest">How to order</p>
        <ol className="mt-1 space-y-1 text-[0.62rem] font-semibold text-ink/60">
          <li>1 · Tap + next to any item</li>
          <li>2 · Check your bag</li>
          <li>3 · Checkout or send on WhatsApp</li>
        </ol>
      </div>
    </div>
  );
}

function EndPage({ onOpenDeals, onRestart }: { onOpenDeals: () => void; onRestart: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 pb-8 text-center">
      <span className="text-5xl" aria-hidden>
        ☕
      </span>
      <h3 className="font-display text-2xl font-extrabold text-forest">Thank you!</h3>
      <p className="max-w-[16rem] text-sm font-bold text-ink/60">Good Food, Great Mood. Open daily till 3:30 AM.</p>
      <div className="mt-2 flex flex-col gap-2">
        <button type="button" onClick={onOpenDeals} className="btn-gold px-4 py-2 text-sm">
          See today&apos;s deals
        </button>
        <button type="button" onClick={onOpenDeals} className="text-xs font-extrabold text-forest/60 underline">
          Back to the first page
        </button>
      </div>
    </div>
  );
}
