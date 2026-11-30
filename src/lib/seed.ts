import type { Banner, Category, Offer, Product, Settings, Storefront } from "./types";

/**
 * SAMPLE DATA.
 * Every price/product below is placeholder data supplied for the demo build.
 * The cafe owner replaces it from /admin (or by running supabase/seed.sql).
 * The only verified fact is the Thursday Deal: 1 Large Pizza + 1L Drink,
 * was Rs 1,800, now Rs 1,600.
 */

export const SEED_SETTINGS: Settings = {
  cafeName: "Daylight Cafe Kharian",
  tagline: "Good Food, Great Mood",
  phone: "0302 7517521",
  whatsapp: "923027517521",
  address: "Noor Plaza, Main GT Road, opposite NADRA Utern, Kharian, 50090",
  hours: "Open daily · closes at 3:30 AM",
  rating: "4.8",
  reviewCount: "92",
  priceRange: "Rs 1,000 – 4,000 per person",
  deliveryFee: "150",
  minOrder: "500",
  deliveryOn: "1",
  cafeOpen: "1",
  instagram: "https://www.instagram.com/daylightcafe521",
  facebook: "https://www.facebook.com/profile.php?id=61584136002154",
  logo: "",
  jazzcashNumber: "0302 7517521",
  easypaisaNumber: "0302 7517521",
  paymentAccountName: "Daylight Cafe",
};

export const SEED_CATEGORIES: { name: string; slug: string; icon: string }[] = [
  { name: "Pizzas", slug: "pizzas", icon: "🍕" },
  { name: "Burgers", slug: "burgers", icon: "🍔" },
  { name: "Shawarma", slug: "shawarma", icon: "🌯" },
  { name: "Fries & Snacks", slug: "snacks", icon: "🍟" },
  { name: "Sandwiches", slug: "sandwiches", icon: "🥪" },
  { name: "Pasta", slug: "pasta", icon: "🍝" },
  { name: "Deals", slug: "deals", icon: "🎁" },
  { name: "Drinks & Coffee", slug: "drinks", icon: "☕" },
  { name: "Desserts", slug: "desserts", icon: "🍰" },
];

export type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  price: number;
  badge: string;
  rating: number;
  sizes: [string, number][] | null;
  addons: [string, number][] | null;
  oldPrice: number | null;
};

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: "pizzas",
    name: "Chicken Tikka Pizza",
    description: "Smoky tikka chicken, onions, peppers & mozzarella",
    price: 750,
    badge: "BESTSELLER",
    rating: 4.9,
    sizes: [["Small", 750], ["Medium", 1150], ["Large", 1650]],
    addons: [["Extra Cheese", 150], ["Stuffed Crust", 250], ["Jalapeños", 80]],
    oldPrice: null,
  },
  {
    slug: "pizzas",
    name: "Pepperoni Pizza",
    description: "Classic pepperoni, rich tomato sauce, extra cheese",
    price: 800,
    badge: "POPULAR",
    rating: 4.8,
    sizes: [["Small", 800], ["Medium", 1250], ["Large", 1750]],
    addons: [["Extra Cheese", 150], ["Stuffed Crust", 250], ["Jalapeños", 80]],
    oldPrice: null,
  },
  {
    slug: "pizzas",
    name: "Fajita Pizza",
    description: "Fajita chicken, capsicum, olives & cheese",
    price: 700,
    badge: "",
    rating: 4.7,
    sizes: [["Small", 700], ["Medium", 1100], ["Large", 1600]],
    addons: [["Extra Cheese", 150], ["Stuffed Crust", 250], ["Jalapeños", 80]],
    oldPrice: null,
  },
  {
    slug: "pizzas",
    name: "Cheese Lover Pizza",
    description: "Four-cheese blend with garlic herb drizzle",
    price: 650,
    badge: "SAVE 15%",
    rating: 4.6,
    sizes: [["Small", 650], ["Medium", 1000], ["Large", 1450]],
    addons: [["Extra Cheese", 150], ["Stuffed Crust", 250], ["Jalapeños", 80]],
    oldPrice: 750,
  },
  {
    slug: "burgers",
    name: "Zinger Burger",
    description: "Crispy spicy chicken fillet, lettuce & mayo",
    price: 550,
    badge: "POPULAR",
    rating: 4.8,
    sizes: null,
    addons: [["Extra Patty", 250], ["Cheese Slice", 60], ["Fries Upgrade", 150]],
    oldPrice: null,
  },
  {
    slug: "burgers",
    name: "Double Beef Burger",
    description: "Two juicy beef patties, cheddar & house sauce",
    price: 850,
    badge: "BESTSELLER",
    rating: 4.9,
    sizes: null,
    addons: [["Extra Patty", 250], ["Cheese Slice", 60], ["Fries Upgrade", 150]],
    oldPrice: null,
  },
  {
    slug: "burgers",
    name: "Daylight Special Burger",
    description: "Our signature stacked burger with caramelised onions",
    price: 750,
    badge: "",
    rating: 4.7,
    sizes: null,
    addons: [["Extra Patty", 250], ["Cheese Slice", 60], ["Fries Upgrade", 150]],
    oldPrice: null,
  },
  {
    slug: "burgers",
    name: "Crispy Chicken Burger",
    description: "Golden crispy chicken, pickles & garlic mayo",
    price: 600,
    badge: "",
    rating: 4.6,
    sizes: null,
    addons: [["Extra Patty", 250], ["Cheese Slice", 60], ["Fries Upgrade", 150]],
    oldPrice: null,
  },
  {
    slug: "shawarma",
    name: "Chicken Shawarma",
    description: "Pita wrap, garlic sauce, pickles & fresh veggies",
    price: 350,
    badge: "",
    rating: 4.7,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "shawarma",
    name: "Zinger Shawarma",
    description: "Crispy zinger strips wrapped with creamy sauce",
    price: 450,
    badge: "POPULAR",
    rating: 4.8,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "shawarma",
    name: "Shawarma Platter",
    description: "2 shawarmas, fries, salad & dip",
    price: 850,
    badge: "",
    rating: 4.8,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "snacks",
    name: "Loaded Fries",
    description: "Crispy fries topped with chicken, cheese & jalapeños",
    price: 550,
    badge: "BESTSELLER",
    rating: 4.8,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "snacks",
    name: "Masala Fries",
    description: "Seasoned fries with tangy chaat masala",
    price: 300,
    badge: "",
    rating: 4.5,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "snacks",
    name: "Crispy Nuggets (6 pcs)",
    description: "Golden chicken nuggets with dipping sauce",
    price: 450,
    badge: "",
    rating: 4.6,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "sandwiches",
    name: "Club Sandwich",
    description: "Triple-decker with chicken, egg, cheese & fries",
    price: 650,
    badge: "",
    rating: 4.7,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "sandwiches",
    name: "Grilled Chicken Sandwich",
    description: "Grilled chicken, cheese & herb mayo on toasted bread",
    price: 550,
    badge: "",
    rating: 4.6,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "pasta",
    name: "Creamy Alfredo Pasta",
    description: "Penne in a rich garlic parmesan cream sauce",
    price: 850,
    badge: "POPULAR",
    rating: 4.8,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "pasta",
    name: "Mushroom Pasta",
    description: "Sautéed mushrooms, herbs & creamy sauce",
    price: 800,
    badge: "",
    rating: 4.6,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "deals",
    name: "Burger Combo Deal",
    description: "1 Zinger Burger + Fries + Drink",
    price: 899,
    badge: "SAVE 15%",
    rating: 4.7,
    sizes: null,
    addons: null,
    oldPrice: 1050,
  },
  {
    slug: "deals",
    name: "Family Feast Deal",
    description: "2 Large Pizzas + 8 Wings + 1.5L Drink",
    price: 3499,
    badge: "SAVE 15%",
    rating: 4.8,
    sizes: null,
    addons: null,
    oldPrice: 4100,
  },
  {
    slug: "drinks",
    name: "Iced Coffee",
    description: "Chilled espresso over ice with creamy milk",
    price: 450,
    badge: "POPULAR",
    rating: 4.8,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "drinks",
    name: "Cold Coffee Frappe",
    description: "Thick blended coffee with whipped cream",
    price: 500,
    badge: "",
    rating: 4.7,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "drinks",
    name: "Caramel Latte",
    description: "Smooth latte with caramel drizzle",
    price: 480,
    badge: "",
    rating: 4.6,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "drinks",
    name: "Soft Drink 1L",
    description: "Pepsi / 7Up / Mirinda – ice cold",
    price: 200,
    badge: "",
    rating: 4.5,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "desserts",
    name: "Chocolate Brownie",
    description: "Warm fudgy brownie with chocolate sauce",
    price: 400,
    badge: "",
    rating: 4.8,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
  {
    slug: "desserts",
    name: "Brownie Platter",
    description: "Assorted brownies & cake slices to share",
    price: 750,
    badge: "",
    rating: 4.7,
    sizes: null,
    addons: null,
    oldPrice: null,
  },
];

export const SEED_BANNERS: Omit<Banner, "id" | "active" | "sortOrder">[] = [
  {
    title: "CRISPY. CHEESY. IRRESISTIBLE.",
    subtitle: "Hot pizzas straight from our oven – till 3:30 AM",
    image: "/food/pizza.jpg",
    buttonText: "Order Now",
    buttonLink: "#menu",
  },
  {
    title: "BURGER NIGHT IS ON",
    subtitle: "Juicy stacks, loaded fries & ice cold drinks",
    image: "/food/burger.jpg",
    buttonText: "Order Now",
    buttonLink: "#menu",
  },
  {
    title: "THURSDAY PIZZA DEAL",
    subtitle: "1 Large Pizza + 1L Drink for just Rs 1,600",
    image: "/food/interior.jpg",
    buttonText: "Grab the Deal",
    buttonLink: "#offers",
  },
];

function nextThursday(): string {
  const d = new Date();
  const day = d.getDay();
  let add = (4 - day + 7) % 7;
  if (add === 0 && (d.getHours() > 1 || d.getMinutes() > 0)) add = 7;
  d.setDate(d.getDate() + add);
  d.setHours(23, 59, 0, 0);
  return d.toISOString();
}

export const SEED_OFFERS: (Omit<Offer, "id" | "active" | "sortOrder" | "items"> & {
  items: [number, string][];
})[] = [
  {
    title: "Thursday Deal",
    description: "1 Large Pizza + 1L Drink",
    image: "/food/pizza.jpg",
    oldPrice: 1800,
    newPrice: 1600,
    validLabel: "Every Thursday",
    validUntil: nextThursday(),
    items: [
      [1, "Large Pizza (any flavour)"],
      [1, "1L Soft Drink"],
    ],
  },
  {
    title: "Money Saving Deal",
    description: "Zinger Burger + Fries + Drink",
    image: "/food/burger.jpg",
    oldPrice: 1100,
    newPrice: 899,
    validLabel: "Mon – Wed",
    validUntil: null,
    items: [
      [1, "Zinger Burger"],
      [1, "Fries"],
      [1, "Drink"],
    ],
  },
  {
    title: "Mega Deal",
    description: "2 Large Pizzas + 8 Wings + 1.5L Drink",
    image: "/food/interior.jpg",
    oldPrice: 4800,
    newPrice: 3999,
    validLabel: "Weekends",
    validUntil: null,
    items: [
      [2, "Large Pizza"],
      [8, "Wings"],
      [1, "1.5L Soft Drink"],
    ],
  },
];

/** SAMPLE reviews – replace with real Google reviews in settings/admin later. */
export const SAMPLE_REVIEWS = [
  {
    name: "Ahmed R.",
    rating: 5,
    text: "Best late-night spot in Kharian. The pizza is hot, cheesy and the staff is super friendly!",
  },
  {
    name: "Sana K.",
    rating: 5,
    text: "Loved the cozy vibe and the cold coffee. Perfect place to hang out with friends.",
  },
  {
    name: "Bilal M.",
    rating: 5,
    text: "Burgers are juicy and the delivery was quick. Open till 3:30 AM is a lifesaver.",
  },
  {
    name: "Hira A.",
    rating: 4,
    text: "Great food, great mood – exactly like the tagline. Shawarma platter is a must try.",
  },
];

const FOOD_IMAGE: Record<string, string> = {
  pizzas: "/food/pizza.jpg",
  burgers: "/food/burger.jpg",
  shawarma: "/food/shawarma.jpg",
  snacks: "/food/fries.jpg",
  sandwiches: "/food/burger.jpg",
  pasta: "/food/pasta.jpg",
  deals: "/food/pizza.jpg",
  drinks: "/food/coffee.jpg",
  desserts: "/food/dessert.jpg",
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function demoCategories(): Category[] {
  return SEED_CATEGORIES.map((c, i) => ({
    id: `cat-${c.slug}`,
    name: c.name,
    slug: c.slug,
    icon: c.icon,
    sortOrder: i,
    active: true,
  }));
}

export function demoProducts(categories = demoCategories()): Product[] {
  return SEED_PRODUCTS.map((p, i) => {
    const cat = categories.find((c) => c.slug === p.slug);
    const id = `p-${slugify(p.name)}`;
    return {
      id,
      categoryId: cat?.id ?? null,
      name: p.name,
      description: p.description,
      image: FOOD_IMAGE[p.slug] ?? "/food/pizza.jpg",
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
}

export function demoStorefront(): Storefront {
  const categories = demoCategories();
  return {
    settings: { ...SEED_SETTINGS },
    categories,
    products: demoProducts(categories),
    banners: SEED_BANNERS.map((b, i) => ({ ...b, id: `banner-${i}`, active: true, sortOrder: i })),
    offers: SEED_OFFERS.map((o, i) => ({
      ...o,
      id: `offer-${i}`,
      active: true,
      sortOrder: i,
      items: o.items.map(([qty, name], ii) => ({ id: `offer-${i}-i${ii}`, qty, name })),
    })),
    source: "demo",
  };
}
