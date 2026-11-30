import "server-only";
import { getSb, supabaseConfigured } from "./supabase/server";
import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_OFFERS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
  demoStorefront,
} from "./seed";
import type { Banner, Category, Offer, Product, Settings, Storefront } from "./types";

type Row = Record<string, unknown>;
const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const num = (v: unknown, fallback = 0): number =>
  typeof v === "number" ? v : Number(v ?? fallback) || fallback;
const nullableNum = (v: unknown): number | null => (v === null || v === undefined ? null : num(v));

function mapCategory(r: Row): Category {
  return {
    id: String(r.id),
    name: str(r.name),
    slug: str(r.slug),
    icon: str(r.icon, "🍽️"),
    sortOrder: num(r.sort_order),
    active: r.active !== false,
  };
}

function mapProduct(r: Row): Product {
  const sizes = Array.isArray(r.product_sizes) ? (r.product_sizes as Row[]) : [];
  const addons = Array.isArray(r.addons) ? (r.addons as Row[]) : [];
  return {
    id: String(r.id),
    categoryId: r.category_id ? String(r.category_id) : null,
    name: str(r.name),
    description: str(r.description),
    image: str(r.image),
    price: num(r.price),
    oldPrice: nullableNum(r.old_price),
    badge: str(r.badge),
    rating: num(r.rating, 4.8),
    active: r.active !== false,
    outOfStock: r.out_of_stock === true,
    bestseller: r.bestseller === true,
    popular: r.popular === true,
    sortOrder: num(r.sort_order),
    sizes: sizes
      .sort((a, b) => num(a.sort_order) - num(b.sort_order))
      .map((s) => ({ id: String(s.id), name: str(s.name), price: num(s.price) })),
    addons: addons
      .sort((a, b) => num(a.sort_order) - num(b.sort_order))
      .map((a) => ({ id: String(a.id), name: str(a.name), price: num(a.price) })),
  };
}

function mapBanner(r: Row): Banner {
  return {
    id: String(r.id),
    title: str(r.title),
    subtitle: str(r.subtitle),
    image: str(r.image),
    buttonText: str(r.button_text, "Order Now"),
    buttonLink: str(r.button_link, "#menu"),
    active: r.active !== false,
    sortOrder: num(r.sort_order),
  };
}

function mapOffer(r: Row): Offer {
  const items = Array.isArray(r.offer_items) ? (r.offer_items as Row[]) : [];
  return {
    id: String(r.id),
    title: str(r.title),
    description: str(r.description),
    image: str(r.image),
    oldPrice: nullableNum(r.old_price),
    newPrice: num(r.new_price),
    validLabel: str(r.valid_label),
    validUntil: r.valid_until ? String(r.valid_until) : null,
    active: r.active !== false,
    sortOrder: num(r.sort_order),
    items: items.map((i) => ({ id: String(i.id), name: str(i.name), qty: num(i.qty, 1) })),
  };
}

async function readStorefront(): Promise<Storefront> {
  const sb = getSb();
  const [settingsRes, categoriesRes, productsRes, bannersRes, offersRes] = await Promise.all([
    sb.from("settings").select("key,value"),
    sb.from("categories").select("*").eq("active", true).order("sort_order"),
    sb
      .from("products")
      .select("*, product_sizes(*), addons(*)")
      .eq("active", true)
      .order("sort_order"),
    sb.from("banners").select("*").eq("active", true).order("sort_order"),
    sb.from("offers").select("*, offer_items(*)").eq("active", true).order("sort_order"),
  ]);

  for (const res of [settingsRes, categoriesRes, productsRes, bannersRes, offersRes]) {
    if (res.error) throw new Error(res.error.message);
  }

  const settings: Settings = { ...SEED_SETTINGS };
  for (const row of (settingsRes.data ?? []) as Row[]) {
    settings[str(row.key)] = str(row.value);
  }

  return {
    settings,
    categories: ((categoriesRes.data ?? []) as Row[]).map(mapCategory),
    products: ((productsRes.data ?? []) as Row[]).map(mapProduct),
    banners: ((bannersRes.data ?? []) as Row[]).map(mapBanner),
    offers: ((offersRes.data ?? []) as Row[]).map(mapOffer),
    source: "supabase",
  };
}

/** Idempotent first-run bootstrap of the sample catalogue. */
export async function ensureSeed(): Promise<void> {
  if (!supabaseConfigured()) return;
  const sb = getSb();
  const existing = await sb.from("categories").select("id", { count: "exact", head: true });
  if (!existing.error && (existing.count ?? 0) > 0) return;

  const settingsRows = Object.entries(SEED_SETTINGS).map(([key, value]) => ({ key, value }));
  await sb.from("settings").upsert(settingsRows, { onConflict: "key" });

  const categoriesRes = await sb
    .from("categories")
    .insert(SEED_CATEGORIES.map((c, i) => ({ name: c.name, slug: c.slug, icon: c.icon, sort_order: i })))
    .select("id,slug");
  if (categoriesRes.error) throw new Error(categoriesRes.error.message);
  const bySlug = new Map<string, string>(
    (categoriesRes.data ?? []).map((c: Row) => [String(c.slug), String(c.id)]),
  );

  for (let i = 0; i < SEED_PRODUCTS.length; i++) {
    const p = SEED_PRODUCTS[i];
    const inserted = await sb
      .from("products")
      .insert({
        category_id: bySlug.get(p.slug) ?? null,
        name: p.name,
        description: p.description,
        image: "",
        price: p.price,
        old_price: p.oldPrice,
        badge: p.badge,
        rating: p.rating,
        bestseller: p.badge === "BESTSELLER",
        popular: p.badge === "POPULAR" || p.badge === "BESTSELLER",
        sort_order: i,
      })
      .select("id")
      .single();
    if (inserted.error) throw new Error(inserted.error.message);
    const productId = String(inserted.data.id);
    if (p.sizes?.length) {
      await sb.from("product_sizes").insert(
        p.sizes.map(([name, price], si) => ({ product_id: productId, name, price, sort_order: si })),
      );
    }
    if (p.addons?.length) {
      await sb.from("addons").insert(
        p.addons.map(([name, price], ai) => ({ product_id: productId, name, price, sort_order: ai })),
      );
    }
  }

  await sb.from("banners").insert(
    SEED_BANNERS.map((b, i) => ({
      title: b.title,
      subtitle: b.subtitle,
      image: b.image,
      button_text: b.buttonText,
      button_link: b.buttonLink,
      sort_order: i,
    })),
  );

  for (let i = 0; i < SEED_OFFERS.length; i++) {
    const o = SEED_OFFERS[i];
    const inserted = await sb
      .from("offers")
      .insert({
        title: o.title,
        description: o.description,
        image: o.image,
        old_price: o.oldPrice,
        new_price: o.newPrice,
        valid_label: o.validLabel,
        valid_until: o.validUntil,
        sort_order: i,
      })
      .select("id")
      .single();
    if (inserted.error) throw new Error(inserted.error.message);
    const offerId = String(inserted.data.id);
    await sb.from("offer_items").insert(
      o.items.map(([qty, name]) => ({ offer_id: offerId, name, qty })),
    );
  }

  await sb.from("settings").upsert({ key: "seeded", value: new Date().toISOString() }, { onConflict: "key" });
}

/**
 * Reads the live catalogue from Supabase. If the database is not configured
 * (or unreachable) the bundled sample catalogue is used so the storefront
 * always renders.
 */
export async function getStorefront(): Promise<Storefront> {
  if (!supabaseConfigured()) return demoStorefront();
  try {
    await ensureSeed();
    return await readStorefront();
  } catch (error) {
    console.error("[storefront] falling back to sample data:", error);
    return demoStorefront();
  }
}

export async function getSettings(): Promise<Settings> {
  if (!supabaseConfigured()) return { ...SEED_SETTINGS };
  try {
    const sb = getSb();
    const { data, error } = await sb.from("settings").select("key,value");
    if (error) throw error;
    const settings: Settings = { ...SEED_SETTINGS };
    for (const row of (data ?? []) as Row[]) settings[str(row.key)] = str(row.value);
    return settings;
  } catch {
    return { ...SEED_SETTINGS };
  }
}
