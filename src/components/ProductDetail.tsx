"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "./StoreProvider";
import { useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { rs } from "@/lib/format";
import { productUnit } from "@/store/cart";
import { addProductToBag } from "@/lib/cartActions";
import type { Product } from "@/lib/types";

export default function ProductDetail({ productId }: { productId: string }) {
  const { products } = useStore();
  const product = products.find((p) => p.id === productId);
  const openSheet = useUi((s) => s.openSheet);

  const [sizeId, setSizeId] = useState<string | null>(null);
  const [addons, setAddons] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSizeId(product.sizes[0]?.id ?? null);
    setAddons([]);
    setNote("");
    setQty(1);
  }, [product]);

  if (!product) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-4xl">🍽️</p>
        <p className="mt-2 font-display text-lg font-extrabold text-forest">Product not found</p>
        <Link href="/products" className="btn3d mt-4 inline-block px-4 py-2 text-sm">
          Back to all products
        </Link>
      </section>
    );
  }

  const unit = productUnit(product, sizeId, addons);

  const add = () => {
    if (product.outOfStock) return;
    addProductToBag(product, { sizeId, addonIds: addons, note, qty });
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-6">
      <Link href="/products" className="mb-3 inline-block text-xs font-extrabold text-forest/60 underline">
        ← All products
      </Link>
      <div className="card3d overflow-hidden">
        <div className="relative aspect-[4/3] bg-sand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image || "/food/pizza.jpg"}
            alt={product.name}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.src = "/food/pizza.jpg";
            }}
          />
          {product.outOfStock && (
            <div className="absolute inset-0 grid place-items-center bg-forest-dark/60">
              <span className="rounded-full bg-white px-3 py-1 font-display text-sm font-extrabold text-forest">Sold out</span>
            </div>
          )}
        </div>
        <div className="p-5">
          <h1 className="font-display text-2xl font-extrabold text-forest">{product.name}</h1>
          <p className="mt-1 text-sm font-semibold text-ink/60">{product.description}</p>
          <p className="mt-2 flex items-center gap-2 text-sm font-bold text-ink/60">
            <span className="text-gold">★ {product.rating.toFixed(1)}</span>
            {product.badge && <span className="rounded-full bg-sand px-2 py-0.5 text-[0.65rem] text-forest">{product.badge}</span>}
          </p>

          {product.sizes.length > 0 && (
            <fieldset className="mt-4">
              <legend className="label">Choose size</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {product.sizes.map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSizeId(size.id)}
                    aria-pressed={sizeId === size.id}
                    className={`rounded-2xl border p-2 text-center transition ${
                      sizeId === size.id
                        ? "border-forest bg-forest text-cream shadow-[0_4px_0_#0b3a1e]"
                        : "border-sand bg-white text-forest hover:border-gold"
                    }`}
                  >
                    <span className="block font-display text-sm font-extrabold">{size.name}</span>
                    <span className="block text-[0.7rem] font-bold opacity-80">{rs(size.price)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {product.addons.length > 0 && (
            <fieldset className="mt-4">
              <legend className="label">Add-ons</legend>
              <div className="space-y-1.5">
                {product.addons.map((addon) => (
                  <label
                    key={addon.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3 py-2 text-sm font-bold text-ink/80 ring-1 ring-sand"
                  >
                    <input
                      type="checkbox"
                      checked={addons.includes(addon.id)}
                      onChange={(e) =>
                        setAddons((current) =>
                          e.target.checked ? [...current, addon.id] : current.filter((id) => id !== addon.id),
                        )
                      }
                      className="h-4 w-4 accent-forest"
                    />
                    <span>{addon.name}</span>
                    <span className="ml-auto text-gold">+ {rs(addon.price)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-4">
            <label className="label" htmlFor="detail-note">
              Special notes / requirements
            </label>
            <textarea
              id="detail-note"
              value={note}
              maxLength={200}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. extra cheese, less spicy, no onions…"
              rows={2}
              className="input resize-none"
            />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="label mb-0">Quantity</span>
            <div className="flex items-center gap-3 rounded-full bg-white p-1 ring-1 ring-sand">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid h-8 w-8 place-items-center rounded-full bg-cream font-display text-lg font-extrabold text-forest"
              >
                −
              </button>
              <span className="min-w-6 text-center font-display text-base font-extrabold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(50, q + 1))}
                className="grid h-8 w-8 place-items-center rounded-full bg-forest font-display text-lg font-extrabold text-cream"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="font-display text-2xl font-extrabold text-forest">{rs(unit * qty)}</span>
            <button
              type="button"
              disabled={product.outOfStock}
              onClick={add}
              className="btn3d flex-1 py-3 text-base"
            >
              {product.outOfStock ? "Sold out" : "Add to Bag"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
