import { NextResponse } from "next/server";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { getSettings } from "@/lib/data";
import { demoStorefront } from "@/lib/seed";
import { normalisePkPhone } from "@/lib/format";
import { rateLimit } from "@/lib/rate-limit";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

type IncomingItem = {
  kind?: string;
  id?: string;
  qty?: number;
  sizeId?: string | null;
  addonIds?: string[];
  note?: string;
};

type Payload = {
  name?: string;
  phone?: string;
  altPhone?: string;
  orderType?: string;
  address?: string;
  area?: string;
  landmark?: string;
  lat?: number | null;
  lng?: number | null;
  deliveryInstructions?: string;
  preferredTime?: string;
  notes?: string;
  paymentMethod?: string;
  transactionId?: string;
  items?: IncomingItem[];
};

const str = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const allowed = await rateLimit(`orders:${ip}`, 8, 600);
  if (!allowed) return bad("Too many orders. Please try again in a few minutes.", 429);

  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return bad("Invalid request.");
  }

  const settings = await getSettings();
  if (settings.cafeOpen === "0") return bad("We are closed right now. Please order during opening hours.");

  const name = str(body.name, 80);
  const phone = normalisePkPhone(str(body.phone, 20));
  const altPhoneRaw = str(body.altPhone, 20);
  const altPhone = altPhoneRaw ? normalisePkPhone(altPhoneRaw) : "";
  const orderType = body.orderType === "pickup" || body.orderType === "dinein" ? body.orderType : "delivery";
  const paymentMethod = ["cod", "jazzcash", "easypaisa"].includes(String(body.paymentMethod))
    ? String(body.paymentMethod)
    : "cod";
  const address = str(body.address, 200);
  const area = str(body.area, 80);
  const landmark = str(body.landmark, 120);
  const instructions = str(body.deliveryInstructions, 200);
  const notes = str(body.notes, 300);
  const preferredTime = str(body.preferredTime, 40) || "ASAP";
  const transactionId = str(body.transactionId, 60);
  const lat = typeof body.lat === "number" && Number.isFinite(body.lat) ? body.lat : null;
  const lng = typeof body.lng === "number" && Number.isFinite(body.lng) ? body.lng : null;

  if (name.length < 2) return bad("Please enter your full name.");
  if (!phone) return bad("Please enter a valid Pakistani mobile number (03XX XXXXXXX).");
  if (altPhoneRaw && !altPhone) return bad("The alternate phone number is not valid.");
  if (orderType === "delivery") {
    if (settings.deliveryOn !== "1") return bad("Delivery is not available right now.");
    if (address.length < 6) return bad("Please enter your full delivery address.");
    if (area.length < 2) return bad("Please enter your area or town.");
  }

  const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
  if (items.length === 0) return bad("Your bag is empty.");

  // Rebuild the order from database prices. Client prices are never trusted.
  const catalogue = supabaseConfigured() ? await loadCatalogue() : demoStorefront();
  const products = new Map<string, Product>();
  for (const product of catalogue.products) {
    products.set(product.id, product);
    products.set(product.name.toLowerCase(), product);
  }

  const orderItems: {
    product_id: string | null;
    name: string;
    size: string;
    addons: string;
    note: string;
    qty: number;
    unit_price: number;
    line_total: number;
  }[] = [];

  for (const item of items) {
    const qty = Math.max(1, Math.min(50, Math.floor(Number(item.qty) || 1)));
    const note = str(item.note, 200);

    if (item.kind === "offer") {
      const offer = catalogue.offers.find((o) => o.id === item.id);
      if (!offer) return bad("A deal in your bag is no longer available.");
      orderItems.push({
        product_id: null,
        name: offer.title,
        size: offer.description,
        addons: offer.items.map((i) => `${i.qty}× ${i.name}`).join(", "),
        note,
        qty,
        unit_price: offer.newPrice,
        line_total: offer.newPrice * qty,
      });
      continue;
    }

    const product = item.id ? products.get(item.id) : undefined;
    if (!product) return bad("An item in your bag is no longer available.");
    if (product.outOfStock) return bad(`${product.name} is sold out.`);
    const size = product.sizes.find((s) => s.id === item.sizeId) ?? null;
    const addonIds = Array.isArray(item.addonIds) ? item.addonIds : [];
    const addons = product.addons.filter((a) => addonIds.includes(a.id));
    const unit = (size ? size.price : product.price) + addons.reduce((sum, a) => sum + a.price, 0);
    if (unit <= 0) return bad("Invalid item price.");
    orderItems.push({
      product_id: product.id,
      name: product.name,
      size: size?.name ?? "",
      addons: addons.map((a) => a.name).join(", "),
      note,
      qty,
      unit_price: unit,
      line_total: unit * qty,
    });
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.line_total, 0);
  const deliveryFee =
    orderType === "delivery" ? Math.max(0, Number(settings.deliveryFee || 0)) : 0;
  const minOrder = Number(settings.minOrder || 0);
  if (orderType === "delivery" && minOrder > 0 && subtotal < minOrder) {
    return bad(`Minimum delivery order is Rs ${minOrder.toLocaleString("en-PK")}.`);
  }
  const total = subtotal + deliveryFee;

  if (!supabaseConfigured()) {
    // Demo mode: no database is attached, so no order is persisted. The
    // customer can still send the same order to the cafe on WhatsApp.
    const demoNo = `DLC-${1042 + (Date.now() % 900)}`;
    return NextResponse.json({
      ok: true,
      orderNo: demoNo,
      subtotal,
      deliveryFee,
      total,
      demo: true,
    });
  }

  try {
    const sb = getSb();
    const { data, error } = await sb.rpc("create_order", {
      p: {
        name,
        phone,
        alt_phone: altPhone,
        order_type: orderType,
        address,
        area,
        landmark,
        lat: lat === null ? "" : String(lat),
        lng: lng === null ? "" : String(lng),
        instructions,
        preferred_time: preferredTime,
        notes,
        payment_method: paymentMethod,
        transaction_id: transactionId,
        subtotal,
        delivery_fee: deliveryFee,
        total,
        items: orderItems.map((item) => ({
          product_id: item.product_id ?? "",
          name: item.name,
          size: item.size,
          addons: item.addons,
          note: item.note,
          qty: item.qty,
          unit_price: item.unit_price,
          line_total: item.line_total,
        })),
      },
    });
    if (error) throw new Error(error.message);
    const row = data as { order_no?: string } | null;
    return NextResponse.json({
      ok: true,
      orderNo: row?.order_no ?? "DLC",
      subtotal,
      deliveryFee,
      total,
    });
  } catch (error) {
    console.error("[orders] create failed", error);
    return bad("We could not save your order. Please try WhatsApp or call us.", 500);
  }
}

async function loadCatalogue() {
  const sb = getSb();
  const [productsRes, offersRes] = await Promise.all([
    sb.from("products").select("*, product_sizes(*), addons(*)").eq("active", true),
    sb.from("offers").select("*, offer_items(*)").eq("active", true),
  ]);
  if (productsRes.error) throw new Error(productsRes.error.message);
  if (offersRes.error) throw new Error(offersRes.error.message);

  return {
    products: (productsRes.data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id),
      name: String(row.name),
      price: Number(row.price ?? 0),
      outOfStock: row.out_of_stock === true,
      sizes: (Array.isArray(row.product_sizes) ? row.product_sizes : []).map(
        (s: Record<string, unknown>) => ({ id: String(s.id), name: String(s.name), price: Number(s.price ?? 0) }),
      ),
      addons: (Array.isArray(row.addons) ? row.addons : []).map((a: Record<string, unknown>) => ({
        id: String(a.id),
        name: String(a.name),
        price: Number(a.price ?? 0),
      })),
    })) as Product[],
    offers: (offersRes.data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id),
      title: String(row.title),
      description: String(row.description ?? ""),
      newPrice: Number(row.new_price ?? 0),
      items: (Array.isArray(row.offer_items) ? row.offer_items : []).map(
        (i: Record<string, unknown>) => ({ qty: Number(i.qty ?? 1), name: String(i.name) }),
      ),
    })),
  };
}
