"use client";

import { create } from "zustand";
import type { Product, SortKey } from "@/lib/types";

export type Toast = { id: number; text: string; tone: "ok" | "error" | "info" };

type UiState = {
  toasts: Toast[];
  cartOpen: boolean;
  checkoutOpen: boolean;
  sideOpen: boolean;
  sheetProduct: Product | null;
  search: string;
  sort: SortKey;
  activeCat: string;
  celebrate: number;
  addedPulse: number;
  hideMascotPulse: number;
  toast: (text: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
  setCartOpen: (open: boolean) => void;
  setCheckoutOpen: (open: boolean) => void;
  setSideOpen: (open: boolean) => void;
  openSheet: (product: Product) => void;
  closeSheet: () => void;
  setSearch: (value: string) => void;
  setSort: (value: SortKey) => void;
  setActiveCat: (value: string) => void;
  fireCelebrate: () => void;
  pulseAdded: () => void;
  closeAll: () => void;
};

let toastId = 0;

export const useUi = create<UiState>((set, get) => ({
  toasts: [],
  cartOpen: false,
  checkoutOpen: false,
  sideOpen: false,
  sheetProduct: null,
  search: "",
  sort: "popular",
  activeCat: "all",
  celebrate: 0,
  addedPulse: 0,
  hideMascotPulse: 0,
  toast: (text, tone = "ok") => {
    const id = ++toastId;
    set((state) => ({
      toasts:
        state.toasts.length >= 3
          ? [...state.toasts.slice(1), { id, text, tone }]
          : [...state.toasts, { id, text, tone }],
    }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 2600);
  },
  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  setCartOpen: (open) => set({ cartOpen: open, sideOpen: false }),
  setCheckoutOpen: (open) => set({ checkoutOpen: open, cartOpen: false, sheetProduct: null }),
  setSideOpen: (open) => set({ sideOpen: open }),
  openSheet: (product) => set({ sheetProduct: product }),
  closeSheet: () => set({ sheetProduct: null }),
  setSearch: (value) => set({ search: value }),
  setSort: (value) => set({ sort: value }),
  setActiveCat: (value) => set({ activeCat: value }),
  fireCelebrate: () => {
    get().toast("Order placed! 🎉");
    set((state) => ({ celebrate: state.celebrate + 1 }));
  },
  pulseAdded: () => set((state) => ({ addedPulse: state.addedPulse + 1 })),
  closeAll: () => set({ cartOpen: false, checkoutOpen: false, sideOpen: false, sheetProduct: null }),
}));
