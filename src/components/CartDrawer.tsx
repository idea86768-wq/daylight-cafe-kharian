"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "./StoreProvider";
import { cartCount, cartSubtotal, useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { rs } from "@/lib/format";

export default function CartDrawer() {
  const open = useUi((s) => s.cartOpen);
  const setOpen = useUi((s) => s.setCartOpen);
  const setCheckoutOpen = useUi((s) => s.setCheckoutOpen);
  const lines = useCart((s) => s.lines);
  const inc = useCart((s) => s.inc);
  const dec = useCart((s) => s.dec);
  const remove = useCart((s) => s.remove);
  const { settings } = useStore();

  const count = cartCount(lines);
  const subtotal = cartSubtotal(lines);
  const fee = settings.deliveryOn === "1" ? Number(settings.deliveryFee || 0) : 0;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-forest-dark/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-cream shadow-[-20px_0_50px_-20px_rgba(11,58,30,.7)]"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <header className="flex items-center justify-between border-b border-sand px-4 py-3">
              <h2 className="font-display text-lg font-extrabold text-forest">
                Your Bag 🛍️ <span className="text-sm font-bold text-ink/45">({count})</span>
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close bag"
                className="grid h-9 w-9 place-items-center rounded-full bg-white font-bold text-ink/50 shadow-sm"
              >
                ✕
              </button>
            </header>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
                <span className="bubble3d h-20 w-20 text-4xl" aria-hidden>
                  🛍️
                </span>
                <p className="mt-2 font-display text-lg font-extrabold text-forest">Your bag is empty</p>
                <p className="text-xs font-semibold text-ink/50">Add something delicious from the menu book.</p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="btn3d mt-3 text-sm"
                >
                  Browse the menu
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
                  {lines.map((line) => (
                    <li key={line.key} className="card3d flex gap-2.5 p-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={line.image || "/food/pizza.jpg"}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                          <p className="min-w-0 flex-1 font-display text-[0.85rem] font-extrabold leading-tight text-forest">
                            {line.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => remove(line.key)}
                            aria-label={`Remove ${line.name}`}
                            className="text-[0.65rem] font-bold text-red-500"
                          >
                            Remove
                          </button>
                        </div>
                        <p className="text-[0.62rem] font-semibold leading-tight text-ink/50">
                          {[line.sizeName, ...line.addons.map((a) => `+${a.name}`)].filter(Boolean).join(" · ") || "Standard"}
                        </p>
                        {line.note && <p className="text-[0.6rem] font-semibold italic text-gold">“{line.note}”</p>}
                        <div className="mt-1 flex items-center justify-between">
                          <div className="flex items-center gap-2 rounded-full bg-cream p-0.5 ring-1 ring-sand">
                            <button
                              type="button"
                              onClick={() => dec(line.key)}
                              aria-label="Decrease"
                              className="grid h-6 w-6 place-items-center rounded-full bg-white font-display font-extrabold text-forest"
                            >
                              −
                            </button>
                            <span className="min-w-4 text-center font-display text-xs font-extrabold">{line.qty}</span>
                            <button
                              type="button"
                              onClick={() => inc(line.key)}
                              aria-label="Increase"
                              className="grid h-6 w-6 place-items-center rounded-full bg-forest font-display font-extrabold text-cream"
                            >
                              +
                            </button>
                          </div>
                          <span className="font-display text-sm font-extrabold text-forest">{rs(line.unit * line.qty)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-sand bg-white/70 px-4 py-3">
                  <div className="flex items-center justify-between text-sm font-bold text-ink/60">
                    <span>Subtotal</span>
                    <span className="font-display text-base text-forest">{rs(subtotal)}</span>
                  </div>
                  {fee > 0 && (
                    <div className="mt-1 flex items-center justify-between text-xs font-semibold text-ink/45">
                      <span>Delivery fee (delivery orders)</span>
                      <span>{rs(fee)}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="btn3d mt-3 w-full py-3"
                  >
                    Proceed to Checkout · {rs(subtotal)}
                  </button>
                  <p className="mt-1.5 text-center text-[0.62rem] font-semibold text-ink/40">
                    Cash on Delivery · JazzCash · Easypaisa
                  </p>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
