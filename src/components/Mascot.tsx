"use client";

import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useUi } from "@/store/ui";

type PoseKey =
  | "thumbsup"
  | "point"
  | "cloche"
  | "notepad"
  | "cheer"
  | "mug"
  | "think"
  | "sign"
  | "cool";

const SRC: Record<PoseKey, string> = {
  thumbsup: "/mascot/pose-thumbsup.webp",
  point: "/mascot/pose-point.webp",
  cloche: "/mascot/pose-cloche.webp",
  notepad: "/mascot/pose-notepad.webp",
  cheer: "/mascot/pose-cheer.webp",
  mug: "/mascot/pose-mug.webp",
  think: "/mascot/pose-think.webp",
  sign: "/mascot/pose-sign.webp",
  cool: "/mascot/pose-cool.webp",
};

const SECTIONS: Record<string, { pose: PoseKey; bubble: string }> = {
  banners: { pose: "thumbsup", bubble: "Fresh deals today! 🔥" },
  categories: { pose: "point", bubble: "Pick your craving 👉" },
  products: { pose: "cloche", bubble: "Hot & fresh! 🍕" },
  menu: { pose: "notepad", bubble: "Tap + and I'll note it ✍️" },
  offers: { pose: "cheer", bubble: "Deals! 🎉" },
  about: { pose: "mug", bubble: "Good Food, Great Mood 😎" },
};

const ABOUT_CYCLE: PoseKey[] = ["mug", "think", "sign", "cool"];

export default function Mascot() {
  const cartOpen = useUi((s) => s.cartOpen);
  const checkoutOpen = useUi((s) => s.checkoutOpen);
  const sideOpen = useUi((s) => s.sideOpen);
  const sheetProduct = useUi((s) => s.sheetProduct);
  const celebrate = useUi((s) => s.celebrate);
  const addedPulse = useUi((s) => s.addedPulse);
  const reduce = useReducedMotion();

  const controls = useAnimationControls();
  const walk = useAnimationControls();

  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const [pose, setPose] = useState<PoseKey | null>(null);
  const [bubble, setBubble] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [cheering, setCheering] = useState(false);

  const poseRef = useRef<PoseKey | null>(null);
  const tokenRef = useRef(0);
  const bubbleTimer = useRef<number | undefined>(undefined);
  const firstShow = useRef(true);
  const lastCelebrate = useRef(0);
  const lastPulse = useRef(0);

  /* ------------------------------------------------------------- boot + prefs */
  useEffect(() => {
    try {
      setHidden(localStorage.getItem("dlc-mascot-hidden") === "1");
    } catch {
      /* ignore */
    }
    const timer = window.setTimeout(() => setReady(true), 600);
    for (const key of Object.keys(SRC) as PoseKey[]) {
      const img = new Image();
      img.src = SRC[key];
    }
    return () => window.clearTimeout(timer);
  }, []);

  const showBubble = useCallback((text: string, duration: number) => {
    window.clearTimeout(bubbleTimer.current);
    setBubble(text);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), duration);
  }, []);

  useEffect(() => () => window.clearTimeout(bubbleTimer.current), []);

  /* ----------------------------------------------- which section is on screen */
  useEffect(() => {
    const ids = Object.keys(SECTIONS);
    let frame = 0;

    const compute = () => {
      const vh = window.innerHeight;
      const footer = document.getElementById("contact");
      if (footer && footer.getBoundingClientRect().top < vh * 0.55) {
        setTarget(null);
        return;
      }
      let best: string | null = null;
      let bestScore = 0;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const visible = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
        if (visible < 120) continue;
        const centre = (Math.max(rect.top, 0) + Math.min(rect.bottom, vh)) / 2;
        const score = visible - Math.abs(centre - vh / 2) * 0.4;
        if (score > bestScore) {
          bestScore = score;
          best = id;
        }
      }
      setTarget(best);
    };

    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  /* ------------------------------------------------------- celebration trigger */
  useEffect(() => {
    if (celebrate === 0 || celebrate === lastCelebrate.current) return;
    lastCelebrate.current = celebrate;
    setCheering(true);
    const timer = window.setTimeout(() => setCheering(false), 6500);
    return () => window.clearTimeout(timer);
  }, [celebrate]);

  /* ------------------------------------- the key sequence: exit left -> enter left */
  useEffect(() => {
    if (!ready) return;

    const modalOpen = cartOpen || checkoutOpen || sideOpen || Boolean(sheetProduct);
    const wanted = cheering
      ? { key: "cheer" as PoseKey, bubble: "Order placed! Thank you 🎉", duration: 6000 }
      : hidden || modalOpen || !target
        ? null
        : {
            key: SECTIONS[target].pose,
            bubble:
              target === "banners" && firstShow.current
                ? "Welcome to Daylight Cafe! 👋"
                : SECTIONS[target].bubble,
            duration: target === "banners" && firstShow.current ? 4000 : 2600,
          };

    const run = async () => {
      const mine = ++tokenRef.current;
      window.clearTimeout(bubbleTimer.current);
      setBubble(null);

      if (poseRef.current !== null) {
        if (reduce) {
          await controls.start({ opacity: 0, transition: { duration: 0.18 } });
        } else {
          await controls.start({ x: "-125%", transition: { duration: 0.45, ease: [0.5, 0, 0.75, 0] } });
        }
        if (mine !== tokenRef.current) return;
      }

      if (!wanted) {
        poseRef.current = null;
        setPose(null);
        return;
      }

      if (wanted.key === "cheer" || target === "banners") firstShow.current = false;

      poseRef.current = wanted.key;
      setPose(wanted.key);
      if (reduce) {
        controls.set({ opacity: 0, x: "0%" });
        await controls.start({ opacity: 1, transition: { duration: 0.25 } });
      } else {
        controls.set({ x: "-125%", opacity: 1 });
        await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
        if (mine !== tokenRef.current) return;
        await controls.start({
          x: "0%",
          transition: { duration: 0.85, ease: [0.34, 1.56, 0.64, 1] },
        });
        if (mine !== tokenRef.current) return;
        void walk.start({
          y: [0, -10, 0, -8, 0, -5, 0],
          rotate: [0, -2, 2, -1.5, 1.5, -0.5, 0],
          transition: { duration: 0.9, ease: "easeInOut" },
        });
      }

      window.setTimeout(() => {
        if (mine === tokenRef.current) showBubble(wanted.bubble, wanted.duration);
      }, 480);
    };

    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, target, hidden, cheering, cartOpen, checkoutOpen, sideOpen, sheetProduct, reduce]);

  /* ------------------------------------------- calm pose cycle in the About section */
  useEffect(() => {
    if (target !== "about" || hidden || cheering || reduce) return;
    const modalOpen = cartOpen || checkoutOpen || sideOpen || Boolean(sheetProduct);
    if (modalOpen) return;
    let index = 0;
    const timer = window.setInterval(() => {
      index = (index + 1) % ABOUT_CYCLE.length;
      poseRef.current = ABOUT_CYCLE[index];
      setPose(ABOUT_CYCLE[index]);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [target, hidden, cheering, reduce, cartOpen, checkoutOpen, sideOpen, sheetProduct]);

  /* ----------------------------------------------------- "noted" hop on cart add */
  useEffect(() => {
    if (addedPulse === 0 || addedPulse === lastPulse.current) return;
    lastPulse.current = addedPulse;
    if (hidden || !poseRef.current) return;
    void walk.start({ y: [0, -14, 0], transition: { duration: 0.3, ease: "easeOut" } });
    showBubble("Noted! ✅", 1800);
  }, [addedPulse, hidden, showBubble]);

  const toggleHidden = () => {
    setHidden((value) => {
      const next = !value;
      try {
        localStorage.setItem("dlc-mascot-hidden", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      if (!next) {
        poseRef.current = null;
        setPose(null);
      }
      return next;
    });
  };

  return (
    <>
      <div
        className={`pointer-events-none fixed bottom-0 left-0 ${cheering ? "z-[60]" : "z-30"}`}
        style={{ width: "clamp(140px, 24vw, 360px)" }}
        aria-hidden={!pose}
      >
        <motion.div animate={controls} initial={reduce ? { opacity: 0 } : { x: "-125%" }} className="relative">
          {pose && (
            <>
              <button
                type="button"
                onClick={toggleHidden}
                aria-label="Hide mascot"
                className="pointer-events-auto absolute left-1 top-0 z-10 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-[0.65rem] font-bold text-ink/50 shadow ring-1 ring-sand"
              >
                ✕
              </button>

              <div className="animate-floaty">
                <motion.div animate={walk}>
                  <AnimatePresence mode="popLayout">
                    <motion.img
                      key={pose}
                      src={SRC[pose]}
                      alt=""
                      role="img"
                      aria-label="Daylight Cafe waiter mascot"
                      draggable={false}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.28 }}
                      className="block h-auto w-full select-none object-contain object-bottom"
                      style={{ maxHeight: "62svh" }}
                    />
                  </AnimatePresence>
                </motion.div>
              </div>

              <AnimatePresence>
                {bubble && (
                  <motion.div
                    key={bubble}
                    aria-live="off"
                    initial={{ opacity: 0, scale: 0.82, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    className="absolute left-[60%] top-[3%] z-20 w-max max-w-[150px] rounded-2xl bg-white px-2.5 py-1.5 font-display text-[10px] font-extrabold leading-snug text-forest shadow-[0_10px_20px_-10px_rgba(11,58,30,.6)] ring-1 ring-sand sm:max-w-[210px] sm:px-3 sm:py-2 sm:text-xs"
                  >
                    <span
                      aria-hidden
                      className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 bg-white ring-1 ring-sand"
                    />
                    {bubble}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>
      </div>

      {hidden && (
        <button
          type="button"
          onClick={toggleHidden}
          aria-label="Show mascot"
          className="fixed bottom-4 left-4 z-40 grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-forest text-cream shadow-[inset_0_2px_0_rgba(255,255,255,.3),0_4px_0_#0b3a1e]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SRC.thumbsup} alt="" className="h-9 w-auto object-contain" />
        </button>
      )}
    </>
  );
}
