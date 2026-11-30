"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import type { Storefront } from "@/lib/types";
import { useCart } from "@/store/cart";

const StoreContext = createContext<Storefront | null>(null);

export function StoreProvider({ data, children }: { data: Storefront; children: ReactNode }) {
  useEffect(() => {
    // Persisted cart is rehydrated after mount to avoid SSR mismatches.
    void useCart.persist.rehydrate();
  }, []);

  return <StoreContext.Provider value={data}>{children}</StoreContext.Provider>;
}

export function useStore(): Storefront {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside <StoreProvider>");
  return value;
}

export function useOpenNow(closeHour = 3.5): boolean {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;
  return hour < closeHour || hour >= 11;
}
