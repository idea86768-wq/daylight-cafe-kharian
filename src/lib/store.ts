import "server-only";
import { put, get } from "@vercel/blob";
import { SEED_SETTINGS, SEED_CATEGORIES, SEED_PRODUCTS, SEED_BANNERS, SEED_OFFERS, demoStorefront } from "./seed";
import type { Banner, Category, Offer, Product, Settings, Storefront } from "./types";
import { slugify } from "./seed";

export type Table = {
  id: string;
  number: number;
  created_at: string;
};

export type OrderItem = {
  product_id: string | null;
  name: string;
  image?: string;
  size: string;
  addons: string;
  note: string;
  qty: number;
  unit_price: number;
  line_total: number;
};

export type Order = {
  id: string;
  order_no: string;
  customer_name: string;
  phone: string;
  alt_phone: string | null;
  order_type: string;
  address: string | null;
  area: string | null;
  landmark: string | null;
  lat: number | null;
  lng: number | null;
  instructions: string | null;
  preferred_time: string | null;
  notes: string | null;
  payment_method: string;
  transaction_id: string | null;
  table_no: number | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: string;
  created_at: string;
  items: OrderItem[];
};

export type Doc = {
  settings: Settings;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  offers: Offer[];
  orders: Order[];
  tables: Table[];
  seeded: boolean;
};

const BLOB_PATH = "store/data.json";

function genId(): string {
  return crypto.randomUUID();
}

let memoryDoc: Doc | null = null;

export async function loadDoc(): Promise<Doc> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    if (!memoryDoc) memoryDoc = await seedDocMemory();
    return memoryDoc;
  }
  try {
    const res = await get(BLOB_PATH, { access: "private" });
    if (!res || !res.stream) return await seedDoc();
    const text = await new Response(res.stream).text();
    const parsed = JSON.parse(text) as Doc;
    if (!Array.isArray(parsed.tables)) parsed.tables = [];
    parsed.orders = (parsed.orders ?? []).map((o) => ({ ...o, table_no: o.table_no ?? null }));
    return parsed;
  } catch {
    // first run or missing file
    return await seedDoc();
  }
}

async function seedDocMemory(): Promise<Doc> {
  const categories = SEED_CATEGORIES.map((c, i) => ({ id: `cat-${c.slug}`, name: c.name, slug: c.slug, icon: c.icon, sortOrder: i, active: true }));
  const products: Product[] = SEED_PRODUCTS.map((p, i) => {
    const cat = categories.find((c) => c.slug === p.slug);
    const id = `p-${slugify(p.name)}`;
    const m: Record<string, string> = { pizzas: "/food/pizza.jpg", burgers: "/food/burger.jpg", shawarma: "/food/shawarma.jpg", snacks: "/food/fries.jpg", sandwiches: "/food/burger.jpg", pasta: "/food/pasta.jpg", deals: "/food/pizza.jpg", drinks: "/food/coffee.jpg", desserts: "/food/dessert.jpg" };
    return { id, categoryId: cat?.id ?? null, name: p.name, description: p.description, image: m[p.slug] ?? "/food/pizza.jpg", price: p.price, oldPrice: p.oldPrice, badge: p.badge, rating: p.rating, active: true, outOfStock: false, bestseller: p.badge === "BESTSELLER", popular: p.badge === "POPULAR" || p.badge === "BESTSELLER", sortOrder: i, sizes: (p.sizes ?? []).map(([name, price], si) => ({ id: `${id}-s${si}`, name, price })), addons: (p.addons ?? []).map(([name, price], ai) => ({ id: `${id}-a${ai}`, name, price })) };
  });
  const banners: Banner[] = SEED_BANNERS.map((b, i) => ({ ...b, id: `banner-${i}`, active: true, sortOrder: i }));
  const offers: Offer[] = SEED_OFFERS.map((o, i) => ({ ...o, id: `offer-${i}`, active: true, sortOrder: i, items: o.items.map(([qty, name], ii) => ({ id: `offer-${i}-i${ii}`, qty, name })) }));
  return { settings: { ...SEED_SETTINGS }, categories, products, banners, offers, orders: [], tables: [], seeded: true };
}

async function seedDoc(): Promise<Doc> {
  const categories = SEED_CATEGORIES.map((c, i) => ({
    id: `cat-${c.slug}`,
    name: c.name,
    slug: c.slug,
    icon: c.icon,
    sortOrder: i,
    active: true,
  }));
  const products: Product[] = SEED_PRODUCTS.map((p, i) => {
    const cat = categories.find((c) => c.slug === p.slug);
    const id = `p-${slugify(p.name)}`;
    return {
      id,
      categoryId: cat?.id ?? null,
      name: p.name,
      description: p.description,
      image: ((): string => {
        const m: Record<string, string> = { pizzas: "/food/pizza.jpg", burgers: "/food/burger.jpg", shawarma: "/food/shawarma.jpg", snacks: "/food/fries.jpg", sandwiches: "/food/burger.jpg", pasta: "/food/pasta.jpg", deals: "/food/pizza.jpg", drinks: "/food/coffee.jpg", desserts: "/food/dessert.jpg" };
        return m[p.slug] ?? "/food/pizza.jpg";
      })(),
      price: p.price,
      oldPrice: p.oldPrice,
      badge: p.badge,
      rating: p.rating,
      active: true,
      outOfStock: false,
      bestseller: p.badge === "BESTSELLER",
      popular: p.badge === "POPULAR" || p.badge === "BESTSELLER",
      sortOrder: i,
      sizes: (p.sizes ?? []).map(([name, price], si) => ({ id: `${id}-s${si}`, name, price })),
      addons: (p.addons ?? []).map(([name, price], ai) => ({ id: `${id}-a${ai}`, name, price })),
    };
  });
  const banners: Banner[] = SEED_BANNERS.map((b, i) => ({ ...b, id: `banner-${i}`, active: true, sortOrder: i }));
  const offers: Offer[] = SEED_OFFERS.map((o, i) => ({
    ...o,
    id: `offer-${i}`,
    active: true,
    sortOrder: i,
    items: o.items.map(([qty, name], ii) => ({ id: `offer-${i}-i${ii}`, qty, name })),
  }));
  const doc: Doc = {
    settings: { ...SEED_SETTINGS },
    categories,
    products,
    banners,
    offers,
    orders: [],
    tables: [],
    seeded: true,
  };
  await saveDoc(doc);
  return doc;
}

export async function saveDoc(doc: Doc): Promise<void> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    memoryDoc = doc;
    return;
  }
  await put(BLOB_PATH, JSON.stringify(doc), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

export { genId };

// ---- helpers mirroring data.ts ----

export async function getSettings(): Promise<Settings> {
  const doc = await loadDoc();
  return { ...doc.settings };
}

export async function getStorefront(): Promise<Storefront> {
  const doc = await loadDoc();
  return {
    settings: { ...doc.settings },
    categories: [...doc.categories].filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder),
    products: [...doc.products].filter((p) => p.active).sort((a, b) => a.sortOrder - b.sortOrder),
    banners: [...doc.banners].filter((b) => b.active).sort((a, b) => a.sortOrder - b.sortOrder),
    offers: [...doc.offers].filter((o) => o.active).sort((a, b) => a.sortOrder - b.sortOrder),
    source: "vercel-blob",
  };
}
