import "server-only";
import { loadDoc, getSettings as storeGetSettings, getStorefront as storeGetStorefront } from "./store";
import type { Banner, Category, Offer, Product, Settings, Storefront } from "./types";

export async function getStorefront(): Promise<Storefront> {
  return storeGetStorefront();
}

export async function getSettings(): Promise<Settings> {
  return storeGetSettings();
}

export { loadDoc };
