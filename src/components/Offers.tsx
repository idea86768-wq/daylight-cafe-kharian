"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useStore } from "./StoreProvider";
import { rs, countdown } from "@/lib/format";
import { addOfferToBag } from "@/lib/cartActions";

export default function Offers() {
  const { offers } = useStore();
  const [now, setNow] = useState(() => Date.now());
  const reduce = useReducedMotion();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="offers" className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-10 sm:px-5" aria-labelledby="offers-heading">
      <div className="mb-4">
        <h2 id="offers-heading" className="section-title">
          Offers &amp; Deals 🎉
        </h2>
        <p className="text-xs font-semibold text-ink/50">Big flavour, small bill. Grab them before they end.</p>
      </div>

      <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {offers.map((offer, index) => {
          const timer = countdown(offer.validUntil, now);
          const saving = offer.oldPrice ? offer.oldPrice - offer.newPrice : 0;
          return (
            <motion.article
              key={offer.id}
              initial={reduce ? false : { opacity: 0, y: 30, rotateX: 12 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              className="card3d card3d-hover w-[85vw] shrink-0 snap-center overflow-hidden sm:w-auto"
            >
              <div className="relative h-44">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={offer.image || "/food/pizza.jpg"}
                  alt={offer.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/90 via-forest-dark/25 to-transparent" />
                <h3 className="absolute bottom-2 left-3 right-16 font-display text-lg font-extrabold text-white drop-shadow">
                  {offer.title}
                </h3>
                {saving > 0 && (
                  <span className="absolute right-3 top-3 -rotate-6 rounded-lg bg-gradient-to-b from-gold-light to-gold px-2 py-1 font-display text-[0.68rem] font-extrabold text-forest-dark shadow-[0_4px_0_rgba(138,98,50,.7)]">
                    SAVE {rs(saving)}
                  </span>
                )}
              </div>

              <div className="p-3.5">
                <p className="text-xs font-bold text-ink/60">{offer.description}</p>
                <ul className="mt-2 space-y-0.5">
                  {offer.items.map((item) => (
                    <li key={item.id} className="flex items-start gap-1.5 text-[0.72rem] font-semibold text-ink/70">
                      <span aria-hidden className="text-leaf">
                        ✔
                      </span>
                      {item.qty}× {item.name}
                    </li>
                  ))}
                </ul>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {offer.validLabel && (
                    <span className="rounded-full bg-sand px-2 py-0.5 text-[0.62rem] font-extrabold text-forest/75">
                      📅 {offer.validLabel}
                    </span>
                  )}
                  {timer && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[0.62rem] font-extrabold ${
                        timer.done ? "bg-ink/10 text-ink/50" : "bg-red-50 text-red-600"
                      }`}
                    >
                      ⏳{" "}
                      {timer.done
                        ? "Ended"
                        : `${timer.d}${"d"} ${String(timer.h).padStart(2, "0")}:${String(timer.m).padStart(2, "0")}:${String(timer.s).padStart(2, "0")}`}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex items-end justify-between gap-2">
                  <div>
                    {offer.oldPrice && (
                      <span className="block text-[0.68rem] font-bold text-ink/35 line-through">{rs(offer.oldPrice)}</span>
                    )}
                    <span className="font-display text-xl font-extrabold text-forest">{rs(offer.newPrice)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => addOfferToBag(offer, e.currentTarget)}
                    className="btn3d px-3 py-1.5 text-xs"
                  >
                    Add to Bag +
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
