import { NextResponse } from "next/server";
import { getSettings, getStorefront } from "@/lib/data";
import { demoStorefront } from "@/lib/seed";
import { normalisePkPhone } from "@/lib/format";
import { rateLimit } from "@/lib/rate-limit";
import type { Product } from "@/lib/types";
import { loadDoc, saveDoc } from "@/lib/store";
import type { Order, OrderItem } from "@/lib/store";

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
  tableNumber?: number | string | null;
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
  const tableNumber =
    body.tableNumber != null && body.tableNumber !== "" && Number.isFinite(Number(body.tableNumber))
      ? Math.max(1, Math.floor(Number(body.tableNumber)))
      : null;
  const orderType = tableNumber
    ? "dinein"
    : body.orderType === "pickup" || body.orderType === "dinein"
      ? body.orderType
      : "delivery";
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

  const catalogue = await getStorefront();
  const products = new Map<string, Product>();
  for (const product of catalogue.products) {
    products.set(product.id, product);
    products.set(product.name.toLowerCase(), product);
  }

  const orderItems: OrderItem[] = [];

  for (const item of items) {
    const qty = Math.max(1, Math.min(50, Math.floor(Number(item.qty) || 1)));
    const note = str(item.note, 200);

    if (item.kind === "offer") {
      const offer = catalogue.offers.find((o) => o.id === item.id);
      if (!offer) return bad("A deal in your bag is no longer available.");
      orderItems.push({
        product_id: null,
        name: offer.title,
        image: offer.image,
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
      image: product.image,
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

  try {
    const doc = await loadDoc();
    const orderNo = `DLC-${1000 + doc.orders.length + 1}`;
    const order: Order = {
      id: crypto.randomUUID(),
      order_no: orderNo,
      customer_name: name,
      phone,
      alt_phone: altPhone || null,
      order_type: orderType,
      address: address || null,
      area: area || null,
      landmark: landmark || null,
      lat,
      lng,
      instructions: instructions || null,
      preferred_time: preferredTime,
      notes: notes || null,
      payment_method: paymentMethod,
      transaction_id: transactionId || null,
      subtotal,
      delivery_fee: deliveryFee,
      total,
      status: "new",
      created_at: new Date().toISOString(),
      table_no: tableNumber,
      items: orderItems,
    };
    doc.orders.push(order);
    await saveDoc(doc);
    return NextResponse.json({ ok: true, orderNo, subtotal, deliveryFee, total });
  } catch (error) {
    console.error("[orders] create failed", error);
    return bad("We could not save your order. Please try WhatsApp or call us.", 500);
  }
}
