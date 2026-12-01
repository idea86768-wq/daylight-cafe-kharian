export type Settings = Record<string, string>;

export type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
  active: boolean;
};

export type ProductSize = { id: string; name: string; price: number };
export type ProductAddon = { id: string; name: string; price: number };

export type Product = {
  id: string;
  categoryId: string | null;
  name: string;
  description: string;
  image: string;
  price: number;
  oldPrice: number | null;
  badge: string;
  rating: number;
  active: boolean;
  outOfStock: boolean;
  bestseller: boolean;
  popular: boolean;
  sortOrder: number;
  sizes: ProductSize[];
  addons: ProductAddon[];
};

export type Banner = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  active: boolean;
  sortOrder: number;
};

export type Offer = {
  id: string;
  title: string;
  description: string;
  image: string;
  oldPrice: number | null;
  newPrice: number;
  validLabel: string;
  validUntil: string | null;
  active: boolean;
  sortOrder: number;
  items: { id: string; name: string; qty: number }[];
};

export type Storefront = {
  settings: Settings;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  offers: Offer[];
  source: "supabase" | "demo" | "vercel-blob";
};

export type CartLine = {
  key: string;
  kind: "product" | "offer";
  id: string;
  name: string;
  image: string;
  sizeId: string | null;
  sizeName: string | null;
  addons: { id: string; name: string; price: number }[];
  unit: number;
  qty: number;
  note: string;
};

export type SortKey = "popular" | "rating" | "price-asc" | "price-desc";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "popular", label: "Popular" },
  { value: "rating", label: "Top rated" },
  { value: "price-asc", label: "Price: low → high" },
  { value: "price-desc", label: "Price: high → low" },
];
