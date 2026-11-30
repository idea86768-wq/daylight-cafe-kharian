"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useStore } from "./StoreProvider";
import { useUi } from "@/store/ui";

export default function Categories() {
  const { categories } = useStore();
  const activeCat = useUi((s) => s.activeCat);
  const setActiveCat = useUi((s) => s.setActiveCat);
  const reduce = useReducedMotion();

  const select = (id: string) => {
    setActiveCat(id);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="categories" className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-7 sm:px-5" aria-labelledby="categories-heading">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 id="categories-heading" className="section-title">
            Categories
          </h2>
          <p className="text-xs font-semibold text-ink/50">What are you in the mood for?</p>
        </div>
        <span className="hidden text-[0.7rem] font-bold text-gold sm:block">Swipe →</span>
      </div>

      <div className="no-scrollbar -mx-3 flex gap-3.5 overflow-x-auto px-3 pb-2 sm:mx-0 sm:px-0">
        <Chip
          id="all"
          icon="🍽️"
          label="All"
          active={activeCat === "all"}
          onClick={() => select("all")}
          reduce={!!reduce}
          delay={0}
        />
        {categories.map((cat, i) => (
          <Chip
            key={cat.id}
            id={cat.id}
            icon={cat.icon}
            label={cat.name}
            active={activeCat === cat.id}
            onClick={() => select(cat.id)}
            reduce={!!reduce}
            delay={i * 0.04}
          />
        ))}
      </div>
    </section>
  );
}

function Chip({
  icon,
  label,
  active,
  onClick,
  reduce,
  delay,
}: {
  id: string;
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
  reduce: boolean;
  delay: number;
}) {
  const image = icon.startsWith("http") || icon.startsWith("/");
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ delay, duration: 0.3 }}
      whileTap={{ scale: 0.92 }}
      className="flex w-[68px] shrink-0 flex-col items-center gap-1.5 sm:w-[76px]"
    >
      <span
        className={`bubble3d h-16 w-16 overflow-hidden text-[1.6rem] transition-all sm:h-[72px] sm:w-[72px] ${
          active ? "scale-105 ring-4 ring-forest ring-offset-2 ring-offset-cream" : ""
        }`}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={icon} alt="" className="h-full w-full object-cover" />
        ) : (
          <span aria-hidden>{icon}</span>
        )}
      </span>
      <span
        className={`line-clamp-2 text-center text-[0.7rem] font-extrabold leading-tight ${
          active ? "text-forest" : "text-ink/65"
        }`}
      >
        {label}
      </span>
    </motion.button>
  );
}
