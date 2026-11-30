"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { useStore } from "./StoreProvider";
import { SAMPLE_REVIEWS } from "@/lib/seed";
import { useUi } from "@/store/ui";

const WHY = [
  { icon: "🍕", title: "Fresh & Hot", text: "Baked to order, never reheated." },
  { icon: "😊", title: "Great Mood", text: "Friendly staff and a cozy corner." },
  { icon: "🌙", title: "Open Late", text: "Till 3:30 AM, every single day." },
  { icon: "🛵", title: "Fast Delivery", text: "Hot food at your door, quickly." },
];

const GALLERY = ["/food/interior.jpg", "/food/pizza.jpg", "/food/coffee.jpg", "/food/dessert.jpg"];

export default function About() {
  const { settings } = useStore();
  const reduce = useReducedMotion();
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [busy, setBusy] = useState(false);
  const toast = useUi((s) => s.toast);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Could not send");
      toast("Message sent! We'll get back to you soon.");
      setForm({ name: "", phone: "", message: "" });
    } catch {
      toast("Could not send your message. Please call us instead.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="about" className="mx-auto max-w-5xl scroll-mt-36 px-3 pt-10 sm:px-5" aria-labelledby="about-heading">
      <div className="mb-4">
        <h2 id="about-heading" className="section-title">
          About us
        </h2>
        <p className="text-xs font-semibold text-ink/50">Good food, great mood — that&apos;s the whole idea.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-[1.35fr_1fr]">
        <div className="card3d p-5 sm:p-6">
          <p className="font-display text-lg font-extrabold text-forest">A little cafe with a big heart</p>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-ink/65">
            Daylight Cafe Kharian started with one simple idea: good food makes a great mood. From smoky
            tikka pizzas and juicy burgers to late-night coffee, everything is made fresh in our kitchen
            on Main GT Road. Whether it&apos;s a family dinner, a study break or a 3 AM craving — there&apos;s
            always a warm seat (and a hot slice) waiting for you.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer" className="btn-gold px-3 py-1.5 text-xs">
              Say hello on WhatsApp
            </a>
            <a href={`tel:${settings.phone}`} className="btn3d px-3 py-1.5 text-xs">
              Call {settings.phone}
            </a>
          </div>
        </div>

        <div className="card3d flex flex-col justify-center p-5 text-center">
          <p className="font-display text-5xl font-extrabold text-forest">{settings.rating}</p>
          <p className="text-lg tracking-widest text-gold" aria-label={`${settings.rating} out of 5`}>
            ★★★★★
          </p>
          <p className="mt-1 text-xs font-bold text-ink/60">{settings.reviewCount} Google reviews</p>
          <p className="mt-2 rounded-full bg-sand px-3 py-1 text-[0.68rem] font-extrabold text-forest/70">
            {settings.priceRange}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {WHY.map((item, index) => (
          <motion.div
            key={item.title}
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.06 }}
            className="card3d p-3.5 text-center"
          >
            <span className="bubble3d h-11 w-11 text-xl" aria-hidden>
              {item.icon}
            </span>
            <p className="mt-2 font-display text-sm font-extrabold text-forest">{item.title}</p>
            <p className="text-[0.66rem] font-semibold leading-snug text-ink/55">{item.text}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {GALLERY.map((src, index) => (
          <motion.div
            key={src}
            whileHover={reduce ? undefined : { rotateY: index % 2 === 0 ? -8 : 8, y: -4 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
            className="aspect-[4/5] overflow-hidden rounded-3xl shadow-[0_14px_26px_-16px_rgba(20,83,45,.7)] [transform-style:preserve-3d]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="Inside Daylight Cafe" loading="lazy" className="h-full w-full object-cover" />
          </motion.div>
        ))}
      </div>

      <div className="mt-8">
        <h3 className="font-display text-xl font-extrabold text-forest">What our guests say</h3>
        <p className="mb-3 text-[0.68rem] font-semibold text-ink/40">
          Sample reviews — replace with your real Google reviews.
        </p>
        <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {SAMPLE_REVIEWS.map((review) => (
            <figure key={review.name} className="card3d w-[78vw] shrink-0 snap-center p-4 sm:w-auto">
              <div className="flex items-center justify-between">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-forest font-display text-xs font-extrabold text-cream">
                  {review.name.charAt(0)}
                </span>
                <span className="text-xs tracking-wider text-gold" aria-label={`${review.rating} stars`}>
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </span>
              </div>
              <blockquote className="mt-2 text-[0.72rem] font-semibold leading-snug text-ink/65">
                “{review.text}”
              </blockquote>
              <figcaption className="mt-2 text-[0.65rem] font-extrabold text-forest/60">{review.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-3 md:grid-cols-2">
        <div className="card3d p-5">
          <h3 className="font-display text-lg font-extrabold text-forest">Opening hours</h3>
          <ul className="mt-2 divide-y divide-sand text-sm font-semibold">
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
              <li key={day} className="flex items-center justify-between py-1.5">
                <span className="text-ink/65">{day}</span>
                <span className="font-display font-extrabold text-forest">11:00 AM – 3:30 AM</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 rounded-xl bg-cream px-3 py-2 text-[0.7rem] font-bold text-forest/70">
            🟢 Open now · closes 3:30 AM · {settings.address}
          </p>
        </div>

        <form onSubmit={submit} className="card3d p-5">
          <h3 className="font-display text-lg font-extrabold text-forest">Send us a message</h3>
          <p className="mb-3 text-[0.68rem] font-semibold text-ink/45">Questions, bookings or feedback — we read everything.</p>
          <div className="space-y-2.5">
            <div>
              <label className="label" htmlFor="contact-name">
                Your name *
              </label>
              <input
                id="contact-name"
                required
                minLength={2}
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
                placeholder="Ali Khan"
              />
            </div>
            <div>
              <label className="label" htmlFor="contact-phone">
                Phone / WhatsApp *
              </label>
              <input
                id="contact-phone"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input"
                placeholder="03XX XXXXXXX"
                inputMode="tel"
              />
            </div>
            <div>
              <label className="label" htmlFor="contact-message">
                Message *
              </label>
              <textarea
                id="contact-message"
                required
                minLength={2}
                maxLength={1000}
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="input resize-none"
                placeholder="Assalam o Alaikum, I'd like to ask about…"
              />
            </div>
            <button type="submit" disabled={busy} className="btn3d w-full text-sm">
              {busy ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
