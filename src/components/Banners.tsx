"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useStore } from "./StoreProvider";

export default function Banners() {
  const { banners } = useStore();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (banners.length < 2 || paused) return;
    timer.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % banners.length);
    }, 5000);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [banners.length, paused]);

  if (!banners.length) {
    return (
      <section id="banners" className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-4 sm:px-5">
        <div className="skeleton h-52 rounded-[28px] sm:h-72" />
      </section>
    );
  }

  const banner = banners[index] ?? banners[0];

  const jump = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="banners" className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-4 sm:px-5" aria-label="Promotions">
      <div
        className="card3d relative h-52 overflow-hidden rounded-[28px] sm:h-72 md:h-80"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={banner.id}
            className="absolute inset-0"
            initial={reduce ? { opacity: 0 } : { x: "80%", opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { x: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { x: "-40%", opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 0.9, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) setIndex((i) => (i + 1) % banners.length);
              else if (info.offset.x > 60) setIndex((i) => (i - 1 + banners.length) % banners.length);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banner.image || "/food/pizza.jpg"}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              draggable={false}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/95 via-forest-dark/60 to-transparent" />

            <div className="relative flex h-full max-w-[78%] flex-col justify-center gap-2 pl-6 sm:max-w-[62%] sm:gap-3 sm:pl-10 md:pl-14">
              <motion.p
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="w-fit rounded-full bg-gold/25 px-2.5 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-[0.18em] text-gold-light backdrop-blur"
              >
                Daylight Cafe Kharian
              </motion.p>
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.28 }}
                className="banner-title font-display text-2xl font-extrabold leading-[1.05] text-white sm:text-4xl md:text-5xl"
              >
                {banner.title}
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.38 }}
                className="max-w-xs text-[0.8rem] font-semibold leading-snug text-cream/95 sm:text-sm"
              >
                {banner.subtitle}
              </motion.p>
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.46 }}>
                <button type="button" onClick={() => jump(banner.buttonLink)} className="btn-gold mt-1 px-4 py-2 text-sm">
                  {banner.buttonText} →
                </button>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-3 right-4 z-10 flex items-center gap-1.5 sm:bottom-5 sm:right-6">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Show promotion ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full transition-all ${
                i === index ? "w-7 bg-gold-light" : "w-2.5 bg-white/60 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
