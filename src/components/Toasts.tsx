"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useUi } from "@/store/ui";

export default function Toasts() {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismissToast);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.button
            key={toast.id}
            type="button"
            onClick={() => dismiss(toast.id)}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className={`pointer-events-auto max-w-sm rounded-full px-4 py-2 text-center font-display text-xs font-extrabold shadow-[0_10px_24px_-10px_rgba(11,58,30,.7)] ${
              toast.tone === "error"
                ? "bg-red-600 text-white"
                : toast.tone === "info"
                  ? "bg-forest-dark text-cream"
                  : "bg-white text-forest ring-1 ring-sand"
            }`}
          >
            {toast.text}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
