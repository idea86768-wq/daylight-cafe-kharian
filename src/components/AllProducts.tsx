"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "./StoreProvider";
import { useUi } from "@/store/ui";
import { useCart } from "@/store/cart";
import { rs } from "@/lib/format";
import { addProductToBag } from "@/lib/cartActions";
import { useReducedMotion, motion } from "framer-motion";
import type { Product } from "@/lib/types";

export default function AllProducts({ title = "All Products" }: { title?: string } = {}) {
  const { products, categories } = useStore();
  const search = useUi((s) => s.search);
  const sort = useUi((s) => s.sort);
  const activeCat = useUi((s) => s.activeCat);
  const setSearch = useUi((s) => s.setSearch);
  const setActiveCat = useUi((s) => s.setActiveCat);
  const openSheet = useUi((s) => s.openSheet);
  const reduce = useReducedMotion();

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

  return (
    <section className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-8 sm:px-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h1 className="section-title">{title}</h1>
          <p className="text-xs font-semibold text-ink/50">
            {filtered.length} {filtered.length === 1 ? "item" : "items"} · fresh from our kitchen
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveCat("all");
            setSearch("");
          }}
          className="shrink-0 rounded-full bg-white px-3 py-1.5 font-display text-xs font-extrabold text-forest shadow-[0_2px_0_rgba(20,83,45,.12)] transition active:translate-y-0.5"
        >
          Clear filters
        </button>
      </div>

      <div className="no-scrollbar -mx-3 mb-4 flex gap-2 overflow-x-auto px-3 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        <button
          type="button"
          onClick={() => setActiveCat("all")}
          className={`shrink-0 rounded-full px-3 py-1.5 font-display text-xs font-extrabold transition ${
            activeCat === "all" ? "bg-forest text-cream" : "bg-white text-forest/80 ring-1 ring-sand"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCat(cat.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 font-display text-xs font-extrabold transition ${
              activeCat === cat.id ? "bg-forest text-cream" : "bg-white text-forest/80 ring-1 ring-sand"
            }`}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products…"
        className="input mb-4"
        aria-label="Search products"
      />

      {filtered.length === 0 ? (
        <div className="card3d grid place-items-center px-6 py-14 text-center">
          <p className="text-4xl">🍽️</p>
          <p className="mt-2 font-display text-lg font-extrabold text-forest">Nothing matches</p>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} openSheet={openSheet} />
          ))}
        </motion.div>
      )}
    </section>
  );
}

function ProductCard({ product, openSheet }: { product: Product; openSheet: (p: Product) => void }) {
  const favourites = useCart((s) => s.favourites);
  const toggleFavourite = useCart((s) => s.toggleFavourite);
  const isFav = favourites.includes(product.id);
  const hasOptions = product.sizes.length > 0 || product.addons.length > 0;
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  const add = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (product.outOfStock) return;
    if (hasOptions) openSheet(product);
    else addProductToBag(product, { from: event.currentTarget });
  };

  return (
    <article className="card3d card3d-hover group relative flex h-full flex-col p-2.5">
      <Link href={`/products/${product.id}`} className="relative mb-2 block aspect-square overflow-hidden rounded-[20px] bg-sand">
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
          <span className="absolute left-1.5 top-1.5 rounded-full bg-forest px-2 py-0.5 font-display text-[0.58rem] font-extrabold uppercase text-cream">
            {product.badge}
          </span>
        )}
        {!product.badge && discount > 0 && (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-red-500 px-2 py-0.5 font-display text-[0.58rem] font-extrabold text-white">
            SAVE {discount}%
          </span>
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
        <div className="mt-auto flex items-end justify-between gap-1 pt-2">
          <span className="font-display text-[1.02rem] font-extrabold text-forest">{rs(product.price)}</span>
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
    </article>
  );
}
