"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "./StoreProvider";
import { cartCount, cartSubtotal, useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { normalisePkPhone, rs, waNumber } from "@/lib/format";
import type { CartLine } from "@/lib/types";

type OrderType = "delivery" | "pickup" | "dinein";
type Payment = "cod" | "jazzcash" | "easypaisa";

type Success = { orderNo: string; total: number; subtotal: number; deliveryFee: number };

type Customer = {
  name: string;
  phone: string;
  altPhone: string;
  address: string;
  area: string;
  landmark: string;
  notes: string;
};

const EMPTY: Customer = {
  name: "",
  phone: "",
  altPhone: "",
  address: "",
  area: "",
  landmark: "",
  notes: "",
};

const STORAGE_KEY = "dlc-customer";

function orderLines(lines: CartLine[]) {
  return lines.map((line) => ({
    kind: line.kind,
    id: line.id,
    qty: line.qty,
    sizeId: line.sizeId,
    addonIds: line.addons.map((a) => a.id),
    note: line.note,
  }));
}

export default function CheckoutModal() {
  const open = useUi((s) => s.checkoutOpen);
  const setOpen = useUi((s) => s.setCheckoutOpen);
  const fireCelebrate = useUi((s) => s.fireCelebrate);
  const toast = useUi((s) => s.toast);
  const { settings } = useStore();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);

  const [customer, setCustomer] = useState<Customer>(EMPTY);
  const [orderType, setOrderType] = useState<OrderType>(settings.deliveryOn === "1" ? "delivery" : "pickup");
  const [payment, setPayment] = useState<Payment>("cod");
  const [transactionId, setTransactionId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [schedule, setSchedule] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);
  const [tableNo, setTableNo] = useState<string | null>(null);

  const subtotal = cartSubtotal(lines);
  const fee = orderType === "delivery" && settings.deliveryOn === "1" ? Number(settings.deliveryFee || 0) : 0;
  const total = subtotal + fee;
  const minOrder = Number(settings.minOrder || 0);
  const closed = settings.cafeOpen === "0";
  const deliveryOff = settings.deliveryOn !== "1";

  useEffect(() => {
    if (!open) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Customer>;
        setCustomer({ ...EMPTY, ...parsed });
      }
    } catch {
      /* ignore corrupt storage */
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setSuccess(null);
    setErrors({});
    if (typeof window !== "undefined") {
      const t = new URLSearchParams(window.location.search).get("table");
      setTableNo(t);
      if (t) setOrderType("dinein");
    }
  }, [open]);

  const preferredTime = schedule || "ASAP";

  const waText = useMemo(() => {
    const bullets = lines.map((line) => {
      const extras = line.addons.length ? ` +${line.addons.map((a) => a.name).join(", ")}` : "";
      const note = line.note ? ` [${line.note}]` : "";
      return `• ${line.qty}× ${line.name}${line.sizeName ? ` (${line.sizeName})` : ""}${extras} – ${rs(line.unit * line.qty)}${note}`;
    });
    const mapLink = coords ? `https://maps.google.com/?q=${coords.lat},${coords.lng}` : "";
    const parts = [
      "*Daylight Cafe Kharian — New Order*",
      success ? `Order: ${success.orderNo}` : "",
      ...bullets,
      `Subtotal: ${rs(subtotal)}`,
      fee ? `Delivery: ${rs(fee)}` : "",
      `*Total: ${rs(total)}*`,
      "",
      `Name: ${customer.name}`,
      `Phone: ${customer.phone}${customer.altPhone ? ` / ${customer.altPhone}` : ""}`,
      `Type: ${orderType}`,
      orderType === "delivery"
        ? `Address: ${customer.address}, ${customer.area}${customer.landmark ? ` (near ${customer.landmark})` : ""}`
        : "",
      mapLink,
      `Time: ${preferredTime}`,
      `Payment: ${payment}${transactionId ? ` (TID ${transactionId})` : ""}`,
      instructions ? `Delivery notes: ${instructions}` : "",
      customer.notes ? `Order notes: ${customer.notes}` : "",
    ];
    return parts.filter(Boolean).join("\n");
  }, [lines, subtotal, fee, total, customer, orderType, preferredTime, payment, transactionId, instructions, coords, success]);

  const waHref = `https://wa.me/${waNumber(settings.whatsapp)}?text=${encodeURIComponent(waText)}`;

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (customer.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!normalisePkPhone(customer.phone)) next.phone = "Enter a valid Pakistani mobile: 03XX XXXXXXX.";
    if (customer.altPhone && !normalisePkPhone(customer.altPhone)) next.altPhone = "Enter a valid mobile number or leave it empty.";
    if (orderType === "delivery") {
      if (customer.address.trim().length < 6) next.address = "Please enter your full delivery address.";
      if (customer.area.trim().length < 2) next.area = "Please enter your area or town.";
      if (deliveryOff) next.orderType = "Delivery is currently unavailable.";
      if (minOrder > 0 && subtotal < minOrder) next.minOrder = `Minimum delivery order is ${rs(minOrder)}.`;
    }
    if (closed) next.cafeOpen = "We are closed right now — please order during opening hours.";
    if (lines.length === 0) next.items = "Your bag is empty.";
    return next;
  };

  const placeOrder = async () => {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customer.name.trim(),
          phone: normalisePkPhone(customer.phone),
          altPhone: customer.altPhone ? normalisePkPhone(customer.altPhone) : "",
          orderType,
          address: customer.address.trim(),
          area: customer.area.trim(),
          landmark: customer.landmark.trim(),
          lat: coords?.lat ?? null,
          lng: coords?.lng ?? null,
          deliveryInstructions: instructions.trim(),
          preferredTime,
          notes: customer.notes.trim(),
          paymentMethod: payment,
          transactionId: transactionId.trim(),
          items: orderLines(lines),
          tableNumber: tableNo ? Number(tableNo) : null,
        }),
      });
      const data = (await res.json()) as Success & { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "We could not place your order.");
      }
      setSuccess({ orderNo: data.orderNo, total: data.total, subtotal: data.subtotal, deliveryFee: data.deliveryFee });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customer));
      clear();
      fireCelebrate();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not place the order.", "error");
    } finally {
      setBusy(false);
    }
  };

  const useLocation = () => {
    if (!navigator.geolocation) {
      toast("Location is not supported on this device.", "error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast("Location added to your delivery.");
      },
      () => toast("Could not read your location. You can still type the address.", "error"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const set = (key: keyof Customer, value: string) => setCustomer((c) => ({ ...c, [key]: value }));

  const orderTypes: { value: OrderType; label: string; icon: string; disabled?: boolean; note?: string }[] = [
    { value: "delivery", label: "Delivery", icon: "🛵", disabled: deliveryOff, note: deliveryOff ? "Unavailable today" : undefined },
    { value: "pickup", label: "Pickup", icon: "🥡" },
    { value: "dinein", label: "Dine-in", icon: "🍽️" },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-forest-dark/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Checkout"
            className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[94svh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] bg-cream shadow-[0_-20px_60px_-20px_rgba(11,58,30,.8)]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <header className="flex shrink-0 items-center justify-between bg-[linear-gradient(180deg,#14532d,#0b3a1e)] px-4 py-3 text-cream">
              <div>
                <h2 className="font-display text-lg font-extrabold">{success ? "Order placed" : "Checkout"}</h2>
                <p className="text-[0.65rem] font-semibold text-cream/65">
                  {cartCount(lines)} items · {rs(subtotal)} · {settings.hours}{tableNo ? ` · Table ${tableNo}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close checkout"
                className="grid h-9 w-9 place-items-center rounded-full bg-white/15 font-bold text-cream"
              >
                ✕
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {success ? (
                <div className="pb-4 text-center">
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-b from-gold-light to-gold text-3xl shadow-[0_4px_0_#8a6232]">
                    🎉
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-extrabold text-forest">Order placed!</h3>
                  <p className="text-sm font-semibold text-ink/60">
                    Thank you {customer.name.split(" ")[0] || "friend"} — we&apos;re on it.
                  </p>
                  <p className="mt-3 inline-block rounded-2xl bg-white px-5 py-2 font-display text-2xl font-extrabold tracking-wide text-gold shadow-[0_3px_0_rgba(184,134,75,.4)] ring-1 ring-sand">
                    {success.orderNo}
                  </p>
                  <div className="mx-auto mt-4 max-w-sm rounded-2xl bg-white p-3 text-left text-xs font-semibold text-ink/70 ring-1 ring-sand">
                    <p className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{rs(success.subtotal)}</span>
                    </p>
                    <p className="flex justify-between">
                      <span>Delivery</span>
                      <span>{success.deliveryFee ? rs(success.deliveryFee) : "—"}</span>
                    </p>
                    <p className="mt-1 flex justify-between border-t border-sand pt-1 font-display text-sm font-extrabold text-forest">
                      <span>Total</span>
                      <span>{rs(success.total)}</span>
                    </p>
                  </div>
                  <div className="mx-auto mt-4 flex max-w-sm flex-col gap-2">
                    <a href={waHref} target="_blank" rel="noreferrer" className="btn-gold w-full py-2.5 text-sm">
                      Send on WhatsApp
                    </a>
                    <button type="button" onClick={() => setOpen(false)} className="btn3d w-full py-2.5 text-sm">
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {closed && (
                    <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
                      We are closed right now — orders reopen at 11:00 AM.
                    </p>
                  )}
                  {deliveryOff && (
                    <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
                      Delivery is unavailable today · pickup & dine-in are open.
                    </p>
                  )}

                  <fieldset>
                    <legend className="label">Order type</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {orderTypes.map((type) => (
                        <button
                          key={type.value}
                          type="button"
                          disabled={type.disabled}
                          onClick={() => setOrderType(type.value)}
                          aria-pressed={orderType === type.value}
                          className={`rounded-2xl border p-2.5 text-center transition ${
                            orderType === type.value
                              ? "border-forest bg-forest text-cream shadow-[0_3px_0_#0b3a1e]"
                              : "border-sand bg-white text-forest"
                          } ${type.disabled ? "opacity-45" : ""}`}
                        >
                          <span className="block text-xl" aria-hidden>
                            {type.icon}
                          </span>
                          <span className="block font-display text-xs font-extrabold">{type.label}</span>
                          {type.note && <span className="block text-[0.55rem] font-bold text-red-500">{type.note}</span>}
                        </button>
                      ))}
                    </div>
                    {errors.orderType && (
                      <p role="alert" className="mt-1 text-[0.7rem] font-bold text-red-600">
                        {errors.orderType}
                      </p>
                    )}
                  </fieldset>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <Field label="Full name *" error={errors.name}>
                      <input
                        value={customer.name}
                        onChange={(e) => set("name", e.target.value)}
                        className="input"
                        autoComplete="name"
                        placeholder="Ali Khan"
                      />
                    </Field>
                    <Field label="Phone *" error={errors.phone}>
                      <input
                        value={customer.phone}
                        onChange={(e) => set("phone", e.target.value)}
                        className="input"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="0302 7517521"
                      />
                    </Field>
                    <Field label="Alternate phone" error={errors.altPhone}>
                      <input
                        value={customer.altPhone}
                        onChange={(e) => set("altPhone", e.target.value)}
                        className="input"
                        inputMode="tel"
                        placeholder="Optional"
                      />
                    </Field>
                    <Field label="Preferred time">
                      <input
                        type="datetime-local"
                        value={schedule}
                        onChange={(e) => setSchedule(e.target.value)}
                        className="input"
                      />
                    </Field>
                  </div>

                  {orderType === "delivery" && (
                    <div className="grid gap-2.5">
                      <Field label="Full address *" error={errors.address}>
                        <input
                          value={customer.address}
                          onChange={(e) => set("address", e.target.value)}
                          className="input"
                          autoComplete="street-address"
                          placeholder="House / street details"
                        />
                      </Field>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <Field label="Area / town *" error={errors.area}>
                          <input
                            value={customer.area}
                            onChange={(e) => set("area", e.target.value)}
                            className="input"
                            placeholder="e.g. Utern, Kharian city"
                          />
                        </Field>
                        <Field label="Nearest landmark">
                          <input
                            value={customer.landmark}
                            onChange={(e) => set("landmark", e.target.value)}
                            className="input"
                            placeholder="e.g. opposite NADRA"
                          />
                        </Field>
                      </div>
                      <button
                        type="button"
                        onClick={useLocation}
                        className="w-fit rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-forest shadow-sm ring-1 ring-sand"
                      >
                        {coords ? "✅ Location added" : "Use my current location 📍"}
                      </button>
                      <Field label="Delivery instructions">
                        <input
                          value={instructions}
                          onChange={(e) => setInstructions(e.target.value)}
                          className="input"
                          placeholder="Gate colour, floor, call on arrival…"
                        />
                      </Field>
                      {errors.minOrder && (
                        <p role="alert" className="text-[0.7rem] font-bold text-red-600">
                          {errors.minOrder}
                        </p>
                      )}
                    </div>
                  )}

                  <fieldset>
                    <legend className="label">Payment</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { value: "cod", label: "Cash", icon: "💵" },
                          { value: "jazzcash", label: "JazzCash", icon: "📱" },
                          { value: "easypaisa", label: "Easypaisa", icon: "📲" },
                        ] as { value: Payment; label: string; icon: string }[]
                      ).map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setPayment(option.value)}
                          aria-pressed={payment === option.value}
                          className={`rounded-2xl border p-2 text-center transition ${
                            payment === option.value
                              ? "border-gold bg-gold/15 text-forest"
                              : "border-sand bg-white text-ink/70"
                          }`}
                        >
                          <span className="block text-lg" aria-hidden>
                            {option.icon}
                          </span>
                          <span className="block font-display text-[0.7rem] font-extrabold">{option.label}</span>
                        </button>
                      ))}
                    </div>
                    {payment !== "cod" && (
                      <div className="mt-2 rounded-xl bg-white p-3 ring-1 ring-sand">
                        <p className="text-[0.7rem] font-bold text-ink/70">
                          Send <span className="text-forest">{rs(total)}</span> to{" "}
                          <span className="font-extrabold">
                            {payment === "jazzcash" ? settings.jazzcashNumber : settings.easypaisaNumber}
                          </span>{" "}
                          ({settings.paymentAccountName}), then enter the transaction ID (optional).
                        </p>
                        <input
                          value={transactionId}
                          onChange={(e) => setTransactionId(e.target.value)}
                          className="input mt-2"
                          placeholder="Transaction ID"
                        />
                      </div>
                    )}
                  </fieldset>

                  <Field label="Special notes">
                    <textarea
                      value={customer.notes}
                      onChange={(e) => set("notes", e.target.value)}
                      maxLength={300}
                      rows={2}
                      className="input resize-none"
                      placeholder="Anything we should know?"
                    />
                  </Field>

                  <div className="rounded-2xl bg-white p-3 ring-1 ring-sand">
                    <p className="flex justify-between text-xs font-semibold text-ink/60">
                      <span>Subtotal</span>
                      <span>{rs(subtotal)}</span>
                    </p>
                    <p className="flex justify-between text-xs font-semibold text-ink/60">
                      <span>Delivery fee</span>
                      <span>{fee ? rs(fee) : "—"}</span>
                    </p>
                    <p className="mt-1 flex justify-between border-t border-sand pt-1.5 font-display text-base font-extrabold text-forest">
                      <span>Total</span>
                      <span>{rs(total)}</span>
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 pb-2">
                    <button type="button" onClick={placeOrder} disabled={busy} className="btn3d w-full py-3">
                      {busy ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          Placing order…
                        </span>
                      ) : (
                        `Place Order · ${rs(total)}`
                      )}
                    </button>
                    <a href={waHref} target="_blank" rel="noreferrer" className="btn-gold w-full py-2.5 text-sm">
                      Send order on WhatsApp
                    </a>
                    <p className="text-center text-[0.6rem] font-semibold text-ink/40">
                      By ordering you agree to pay on delivery or at the counter.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {error && (
        <span role="alert" className="mt-1 block text-[0.68rem] font-bold text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}
