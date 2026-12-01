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

/** What the mascot does when a given section reaches the middle of the screen. */
type Act = {
  pose: PoseKey;
  bubble: string;
  /** extra acting beats: [delay in ms, bubble text, animation] */
  beats?: { at: number; bubble: string; pose?: PoseKey; move?: "write" | "hop" }[];
  /** when the act is over and the mascot walks back off to the left */
  exitAt: number;
  /** quiet section: no act, the mascot just walks back off to the left */
  exitOnly?: boolean;
};

const ACTS: Record<string, Act> = {
  banners: {
    pose: "thumbsup",
    bubble: "Welcome to Daylight Cafe! 👋",
    exitAt: 3200,
  },
  categories: {
    pose: "point",
    bubble: "Pick your craving 👉",
    exitAt: 0,
    exitOnly: true,
  },
  products: {
    pose: "notepad",
    bubble: "I've got my notepad — go ahead ✍️",
    beats: [
      { at: 1700, bubble: "scribble… scribble… ✍️", move: "write" },
      { at: 4200, bubble: "Noted! ✅", move: "hop" },
    ],
    exitAt: 6200,
  },
  menu: {
    pose: "notepad",
    bubble: "Let me write this order down ✍️",
    beats: [
      { at: 1800, bubble: "scribble… scribble… ✍️", move: "write" },
      { at: 4400, bubble: "Noted! ✅", move: "hop" },
    ],
    exitAt: 6400,
  },
  offers: {
    pose: "cheer",
    bubble: "Deals on deals! 🎉",
    beats: [{ at: 1900, bubble: "Grab them before they end ⏰", move: "hop" }],
    exitAt: 4200,
  },
  about: {
    pose: "mug",
    bubble: "Good Food, Great Mood 😎",
    exitAt: 0,
    exitOnly: true,
  },
};

/** one step of the walk cycle: bob up/down and sway side to side */
const STEP_Y = [0, -9, 0, -7, 0, -9, 0, -7, 0];
const STEP_ROT = [0, -2.5, 2.5, -2, 2, -2.5, 2.5, -2, 0];
const WRITE_ROT = [-2, 2, -2, 2, -2, 2, 0];
const WRITE_Y = [0, -3, 0, -3, 0, -3, 0];

const wait = (ms: number) => new Promise<null>((resolve) => window.setTimeout(() => resolve(null), ms));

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

  const visibleRef = useRef(false);
  const tokenRef = useRef(0);
  const bubbleTimer = useRef<number | undefined>(undefined);
  const lastCelebrate = useRef(0);
  const lastPulse = useRef(0);

  /* ------------------------------------------------------------- boot + prefs */
  useEffect(() => {
    try {
      setHidden(localStorage.getItem("dlc-mascot-hidden") === "1");
    } catch {
      /* ignore */
    }
    const timer = window.setTimeout(() => setReady(true), 500);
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
    const ids = Object.keys(ACTS);
    let frame = 0;

    const compute = () => {
      const vh = window.innerHeight;
      const footer = document.getElementById("contact");
      if (footer && footer.getBoundingClientRect().top < vh * 0.5) {
        setTarget(null);
        return;
      }
      if (window.scrollY < 120) {
        setTarget("banners");
        return;
      }
      let best: string | null = null;
      let bestScore = 0;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const visible = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
        if (visible < 110) continue;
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
    const timer = window.setTimeout(() => setCheering(false), 7200);
    return () => window.clearTimeout(timer);
  }, [celebrate]);

  /* ------------------------------------------- walk out to the left (no vanish) */
  const walkOut = useCallback(
    async (token: number) => {
      window.clearTimeout(bubbleTimer.current);
      setBubble(null);
      if (!visibleRef.current) return;
      const duration = reduce ? 0.2 : 1.05;
      await Promise.all([
        controls.start({
          x: "-160%",
          transition: reduce
            ? { duration }
            : { duration, ease: [0.45, 0, 0.75, 0.2] },
        }),
        reduce
          ? Promise.resolve(null)
          : walk.start({
              y: STEP_Y,
              rotate: STEP_ROT,
              transition: { duration, ease: "linear" },
            }),
      ]);
      if (token !== tokenRef.current) return;
      visibleRef.current = false;
      setPose(null);
    },
    [controls, walk, reduce],
  );

  /* ------------------------------------ walk in from the left, stop, then act */
  const walkIn = useCallback(
    (key: PoseKey, token: number) => {
      setPose(key);
      controls.set({ x: "-160%", opacity: 1 });
      visibleRef.current = true;
      const duration = reduce ? 0.2 : 1.45;
      void controls.start({ x: "0%", transition: { duration, ease: "linear" } });
      if (!reduce) {
        void walk.start({
          y: STEP_Y,
          rotate: STEP_ROT,
          transition: { duration, ease: "linear" },
        });
      }
      window.setTimeout(() => {
        if (token === tokenRef.current && !reduce) {
          void walk.start({ scale: [1, 1.03, 1], transition: { duration: 0.4 } });
        }
      }, duration * 1000);
    },
    [controls, walk, reduce],
  );

  /* ------------------------------------------------ the section-by-section skit */
  useEffect(() => {
    if (!ready) return;

    const modalOpen = cartOpen || checkoutOpen || sideOpen || Boolean(sheetProduct);
    const token = ++tokenRef.current;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => {
      timers.push(
        window.setTimeout(() => {
          if (token === tokenRef.current) fn();
        }, ms),
      );
    };

    if (hidden || modalOpen) {
      void walkOut(token);
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    const act: Act | null = cheering
      ? {
          pose: "cheer",
          bubble: "Order placed! Thank you 🎉",
          beats: [{ at: 2100, bubble: "Your food is on its way 🔥", move: "hop" }],
          exitAt: 6400,
        }
      : target
        ? ACTS[target] ?? null
        : null;

    if (!act || act.exitOnly) {
      void walkOut(token);
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    (async () => {
      if (visibleRef.current) {
        await walkOut(token);
        if (token !== tokenRef.current) return;
        await wait(160);
        if (token !== tokenRef.current) return;
      }

      walkIn(act.pose, token);
      const arrive = reduce ? 260 : 1500;

      // the welcome line lands once the mascot has finished walking in
      at(arrive, () => showBubble(act.bubble, 3200));

      for (const beat of act.beats ?? []) {
        at(arrive + beat.at, () => {
          if (beat.pose) {
            setPose(beat.pose);
          }
          if (beat.move === "write") {
            void walk.start({
              rotate: WRITE_ROT,
              y: WRITE_Y,
              transition: { duration: 1.5, repeat: 2, ease: "easeInOut" },
            });
            showBubble(beat.bubble, 3000);
          } else {
            if (beat.move === "hop" && !reduce) {
              void walk.start({
                y: [0, -18, 0, -12, 0],
                transition: { duration: 0.65, ease: "easeOut" },
              });
            }
            showBubble(beat.bubble, 2800);
          }
        });
      }

      // after the act the mascot walks back off to the left instead of vanishing
      at(arrive + act.exitAt, () => {
        void walkOut(token);
      });
    })();

    return () => timers.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, target, hidden, cheering, cartOpen, checkoutOpen, sideOpen, sheetProduct, reduce]);

  /* ----------------------------------------------------- "noted" hop on cart add */
  useEffect(() => {
    if (addedPulse === 0 || addedPulse === lastPulse.current) return;
    lastPulse.current = addedPulse;
    if (hidden || !visibleRef.current) return;
    if (!reduce) void walk.start({ y: [0, -14, 0], transition: { duration: 0.32, ease: "easeOut" } });
    showBubble("Noted! ✅", 1800);
  }, [addedPulse, hidden, showBubble, reduce]);

  const toggleHidden = () => {
    setHidden((value) => {
      const next = !value;
      try {
        localStorage.setItem("dlc-mascot-hidden", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return (
    <>
      <div
        className={`pointer-events-none fixed bottom-0 left-0 ${cheering ? "z-[60]" : "z-30"}`}
        style={{ width: "clamp(96px, 16vw, 230px)" }}
        aria-hidden={!pose}
      >
        <motion.div animate={controls} initial={reduce ? { opacity: 0 } : { x: "-160%" }} className="relative">
          {pose && (
            <>
              <button
                type="button"
                onClick={toggleHidden}
                aria-label="Hide mascot"
                className="pointer-events-auto absolute left-0.5 top-0 z-10 grid h-5 w-5 place-items-center rounded-full bg-white/90 text-[0.6rem] font-bold text-ink/50 shadow ring-1 ring-sand"
              >
                ✕
              </button>

              {/* soft ground shadow so the walk reads as walking */}
              <span
                aria-hidden
                className="absolute bottom-0.5 left-1/2 h-2 w-[62%] -translate-x-1/2 rounded-full bg-forest/20 blur-[3px]"
              />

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
                      transition={{ duration: 0.24 }}
                      className="relative block h-auto w-full select-none object-contain object-bottom"
                      style={{ maxHeight: "48svh" }}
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
                    className="absolute left-[56%] top-[2%] z-20 w-max max-w-[140px] rounded-2xl bg-white px-2.5 py-1.5 font-display text-[10px] font-extrabold leading-snug text-forest shadow-[0_10px_20px_-10px_rgba(11,58,30,.6)] ring-1 ring-sand sm:max-w-[190px] sm:px-3 sm:py-2 sm:text-xs"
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
          className="fixed bottom-4 left-4 z-40 grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-forest text-cream shadow-[inset_0_2px_0_rgba(255,255,255,.3),0_4px_0_#0b3a1e]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SRC.thumbsup} alt="" className="h-8 w-auto object-contain" />
        </button>
      )}
    </>
  );
}
