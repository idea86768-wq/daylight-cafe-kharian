"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import { useStore } from "./StoreProvider";
import { useUi } from "@/store/ui";
import { rs } from "@/lib/format";
import { useCart } from "@/store/cart";
import { addProductToBag } from "@/lib/cartActions";
import type { Product } from "@/lib/types";

export default function Products() {
  const { products, categories } = useStore();
  const search = useUi((s) => s.search);
  const sort = useUi((s) => s.sort);
  const activeCat = useUi((s) => s.activeCat);
  const setSearch = useUi((s) => s.setSearch);
  const setActiveCat = useUi((s) => s.setActiveCat);
  const reduce = useReducedMotion();

  const category = categories.find((c) => c.id === activeCat);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.active) return false;
      if (activeCat !== "all" && p.categoryId !== activeCat) return false;
      if (!term) return true;
      return (
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.badge.toLowerCase().includes(term)
      );
    });

    const rank = (p: Product) => (p.bestseller ? 0 : p.popular ? 1 : 2);
    return [...list].sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      return rank(a) - rank(b) || a.sortOrder - b.sortOrder;
    });
  }, [products, activeCat, search, sort]);

  const limited = activeCat === "all" && !search.trim();
  const visible = limited ? filtered.slice(0, 8) : filtered;

  const heading = search.trim()
    ? `Results for “${search.trim()}”`
    : category
      ? category.name
      : "Popular Items";

  const reset = () => {
    setActiveCat("all");
    setSearch("");
  };

  return (
    <section id="products" className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-8 sm:px-5" aria-labelledby="products-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 id="products-heading" className="section-title">
            {heading}
          </h2>
          <p className="text-xs font-semibold text-ink/50">
            {filtered.length} {filtered.length === 1 ? "item" : "items"} · fresh from our kitchen
          </p>
        </div>
        {activeCat !== "all" || search ? (
          <button
            type="button"
            onClick={reset}
            className="shrink-0 rounded-full bg-white px-3 py-1.5 font-display text-xs font-extrabold text-forest shadow-[0_2px_0_rgba(20,83,45,.12)] transition active:translate-y-0.5"
          >
            Clear filters
          </button>
        ) : (
          <a
            href="/products"
            className="shrink-0 rounded-full bg-white px-3 py-1.5 font-display text-xs font-extrabold text-forest shadow-[0_2px_0_rgba(20,83,45,.12)] transition active:translate-y-0.5"
          >
            See all
          </a>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="card3d grid place-items-center px-6 py-14 text-center">
          <p className="text-4xl">🍽️</p>
          <p className="mt-2 font-display text-lg font-extrabold text-forest">Nothing matches that search</p>
          <p className="text-xs font-semibold text-ink/50">Try “pizza”, “burger” or clear the filters.</p>
          <button type="button" onClick={reset} className="btn3d mt-4 text-sm">
            Show everything
          </button>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence initial={false}>
            {visible.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.22 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

function ProductCard({ product }: { product: Product }) {
  const openSheet = useUi((s) => s.openSheet);
  const favourites = useCart((s) => s.favourites);
  const toggleFavourite = useCart((s) => s.toggleFavourite);
  const isFav = favourites.includes(product.id);
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;
  const hasOptions = product.sizes.length > 0 || product.addons.length > 0;

  const add = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (product.outOfStock) return;
    if (hasOptions) openSheet(product);
    else addProductToBag(product, { from: event.currentTarget });
  };

  return (
    <article className="card3d card3d-hover group relative flex h-full flex-col p-2.5">
      <Link href={`/products/${product.id}`} className="relative mb-2 block aspect-square overflow-hidden rounded-[20px] bg-sand shadow-[0_8px_16px_-10px_rgba(20,83,45,.6)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image || "/food/pizza.jpg"}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = "/food/pizza.jpg";
          }}
        />
        {product.badge && (
          <span
            className={`absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 font-display text-[0.58rem] font-extrabold uppercase tracking-wide shadow-sm ${
              product.badge === "BESTSELLER"
                ? "bg-gradient-to-b from-gold-light to-gold text-forest-dark"
                : product.badge === "POPULAR"
                  ? "bg-forest text-cream"
                  : product.badge === "NEW"
                    ? "bg-sky-500 text-white"
                    : "bg-red-500 text-white"
            }`}
          >
            {product.badge}
          </span>
        )}
        {!product.badge && discount > 0 && (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-red-500 px-2 py-0.5 font-display text-[0.58rem] font-extrabold text-white">
            SAVE {discount}%
          </span>
        )}
        <button
          type="button"
          aria-label={isFav ? `Remove ${product.name} from favourites` : `Favourite ${product.name}`}
          aria-pressed={isFav}
          onClick={() => toggleFavourite(product.id)}
          className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-sm shadow-sm transition active:scale-90"
        >
          <span aria-hidden className={isFav ? "text-red-500" : "text-ink/25"}>
            {isFav ? "♥" : "♡"}
          </span>
        </button>
        {product.outOfStock && (
          <div className="absolute inset-0 grid place-items-center bg-forest-dark/60 backdrop-grayscale">
            <span className="rounded-full bg-white px-3 py-1 font-display text-xs font-extrabold text-forest">Sold out</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-0.5">
        <Link href={`/products/${product.id}`}>
          <h3 className="line-clamp-1 font-display text-[0.94rem] font-extrabold leading-tight text-forest">
            {product.name}
          </h3>
        </Link>
        <p className="line-clamp-2 min-h-[2.1em] text-[0.68rem] font-semibold leading-snug text-ink/55">
          {product.description}
        </p>

        <div className="mt-1 flex items-center gap-1 text-[0.65rem] font-bold text-ink/60">
          <span className="text-gold">★</span> {product.rating.toFixed(1)}
          {product.sizes.length > 1 && (
            <span className="ml-auto rounded-full bg-sand px-1.5 py-0.5 text-[0.58rem] text-forest/70">
              {product.sizes.length} sizes
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-1 pt-2">
          <div className="min-w-0 leading-none">
            {product.sizes.length > 0 && <span className="block text-[0.55rem] font-bold uppercase text-ink/40">from</span>}
            <span className="font-display text-[1.02rem] font-extrabold text-forest">{rs(product.price)}</span>
            {product.oldPrice && (
              <span className="ml-1 text-[0.62rem] font-bold text-ink/35 line-through">{rs(product.oldPrice)}</span>
            )}
          </div>
          <button
            type="button"
            onClick={add}
            disabled={product.outOfStock}
            aria-label={`Add ${product.name} to bag`}
            className="btn3d h-10 w-10 shrink-0 !p-0 text-xl leading-none"
          >
            <span aria-hidden className="-mt-0.5">+</span>
          </button>
        </div>
      </div>
    </article>
  );
}
