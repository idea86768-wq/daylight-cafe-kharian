"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine, Product } from "@/lib/types";

type CartState = {
  lines: CartLine[];
  favourites: string[];
  addLine: (line: Omit<CartLine, "key">) => void;
  inc: (key: string) => void;
  dec: (key: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  toggleFavourite: (id: string) => void;
};

export function lineKey(line: Omit<CartLine, "key">): string {
  const addons = line.addons.map((a) => a.id).sort().join(",");
  return [line.kind, line.id, line.sizeId ?? "", addons, line.note.trim()].join("|");
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      favourites: [],
      addLine: (input) =>
        set((state) => {
          const key = lineKey(input);
          const existing = state.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.key === key ? { ...l, qty: Math.min(50, l.qty + input.qty) } : l,
              ),
            };
          }
          return { lines: [...state.lines, { ...input, key, qty: Math.min(50, input.qty) }] };
        }),
      inc: (key) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(50, l.qty + 1) } : l)),
        })),
      dec: (key) =>
        set((state) => ({
          lines: state.lines
            .map((l) => (l.key === key ? { ...l, qty: l.qty - 1 } : l))
            .filter((l) => l.qty > 0),
        })),
      remove: (key) => set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      toggleFavourite: (id) =>
        set((state) => ({
          favourites: state.favourites.includes(id)
            ? state.favourites.filter((f) => f !== id)
            : [...state.favourites, id],
        })),
    }),
    {
      name: "dlc-cart-v1",
      skipHydration: true,
      partialize: (state) => ({ lines: state.lines, favourites: state.favourites }),
    },
  ),
);

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.qty, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.unit * l.qty, 0);
}

export function productUnit(product: Product, sizeId: string | null, addonIds: string[]): number {
  const size = product.sizes.find((s) => s.id === sizeId);
  const base = size ? size.price : product.price;
  const extras = product.addons
    .filter((a) => addonIds.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  return base + extras;
}
