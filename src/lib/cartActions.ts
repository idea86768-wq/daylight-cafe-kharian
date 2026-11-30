"use client";

import { useCallback } from "react";
import type { Offer, Product } from "@/lib/types";
import { productUnit, useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { flyToCart } from "@/lib/fly";

export function addProductToBag(
  product: Product,
  options: {
    sizeId?: string | null;
    addonIds?: string[];
    note?: string;
    qty?: number;
    from?: HTMLElement | null;
  } = {},
) {
  const sizeId = options.sizeId ?? product.sizes[0]?.id ?? null;
  const size = product.sizes.find((s) => s.id === sizeId) ?? null;
  const addonIds = options.addonIds ?? [];
  const addons = product.addons.filter((a) => addonIds.includes(a.id));
  const unit = productUnit(product, size ? size.id : null, addonIds);
  const qty = Math.max(1, Math.min(50, options.qty ?? 1));
  const note = (options.note ?? "").slice(0, 200);

  useCart.getState().addLine({
    kind: "product",
    id: product.id,
    name: product.name,
    image: product.image,
    sizeId: size?.id ?? null,
    sizeName: size?.name ?? null,
    addons,
    unit,
    qty,
    note,
  });

  useUi.getState().toast(`${qty}× ${product.name} added to bag`);
  useUi.getState().pulseAdded();
  if (options.from) flyToCart(options.from.getBoundingClientRect());
}

export function addOfferToBag(offer: Offer, from?: HTMLElement | null) {
  useCart.getState().addLine({
    kind: "offer",
    id: offer.id,
    name: offer.title,
    image: offer.image,
    sizeId: null,
    sizeName: offer.description,
    addons: [],
    unit: offer.newPrice,
    qty: 1,
    note: "",
  });
  useUi.getState().toast(`${offer.title} added to bag`);
  useUi.getState().pulseAdded();
  if (from) flyToCart(from.getBoundingClientRect());
}

export function useAddToBag() {
  return useCallback(addProductToBag, []);
}
