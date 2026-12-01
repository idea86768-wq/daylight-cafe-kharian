"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useUi } from "@/store/ui";
import { rs } from "@/lib/format";
import { productUnit } from "@/store/cart";
import { addProductToBag } from "@/lib/cartActions";

export default function ProductSheet() {
  const product = useUi((s) => s.sheetProduct);
  const close = useUi((s) => s.closeSheet);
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

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const unit = product ? productUnit(product, sizeId, addons) : 0;

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-forest-dark/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-cream shadow-[0_-20px_50px_-20px_rgba(11,58,30,.6)]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between bg-cream/95 px-4 pb-2 pt-3 backdrop-blur">
              <span className="mx-auto h-1.5 w-12 rounded-full bg-ink/15" aria-hidden />
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-3 grid h-8 w-8 place-items-center rounded-full bg-white font-bold text-ink/50 shadow-sm"
              >
                ✕
              </button>
            </div>

            <div className="px-4 pb-6">
              <div className="relative mb-3 h-44 overflow-hidden rounded-3xl bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.image || "/food/pizza.jpg"} alt={product.name} className="h-full w-full object-cover" />
                {product.outOfStock && (
                  <div className="absolute inset-0 grid place-items-center bg-forest-dark/60">
                    <span className="rounded-full bg-white px-3 py-1 font-display text-sm font-extrabold text-forest">Sold out</span>
                  </div>
                )}
              </div>

              <h2 className="font-display text-xl font-extrabold text-forest">{product.name}</h2>
              <p className="text-sm font-semibold text-ink/60">{product.description}</p>
              <p className="mt-1 flex items-center gap-2 font-display text-lg font-extrabold text-gold">
                <span>★ {product.rating.toFixed(1)}</span>
                <span className="text-sm text-ink/50">· {rs(product.price)}</span>
              </p>

              {product.sizes.length > 0 && (
                <fieldset className="mt-4">
                  <legend className="label">Choose size</legend>
                  <div className="grid grid-cols-3 gap-2">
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
                              e.target.checked
                                ? [...current, addon.id]
                                : current.filter((id) => id !== addon.id),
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
                <label className="label" htmlFor="sheet-note">
                  Special notes
                </label>
                <textarea
                  id="sheet-note"
                  value={note}
                  maxLength={200}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. less spicy, no onions…"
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

              <button
                type="button"
                disabled={product.outOfStock}
                onClick={() => {
                  addProductToBag(product, { sizeId, addonIds: addons, note, qty });
                  close();
                }}
                className="btn3d mt-5 w-full py-3 text-base"
              >
                {product.outOfStock ? "Sold out" : `Add to Bag · ${rs(unit * qty)}`}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
