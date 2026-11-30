import Logo from "./Logo";
import type { Settings } from "@/lib/types";

export default function Footer({ settings }: { settings: Settings }) {
  const directions =
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent("Noor Plaza, Main GT Road, Kharian 50090, Pakistan");
  const mapSrc =
    "https://www.google.com/maps?q=" +
    encodeURIComponent("Noor Plaza, Main GT Road, Kharian 50090, Pakistan") +
    "&output=embed";

  return (
    <footer id="contact" className="mt-12 scroll-mt-32 bg-[linear-gradient(180deg,#14532d,#0b3a1e)] pb-24 pt-10 text-cream">
      <div className="mx-auto grid max-w-5xl gap-7 px-4 sm:px-5 md:grid-cols-2">
        <div>
          <Logo light src={settings.logo} />
          <p className="mt-3 font-display text-lg font-extrabold text-gold-light">{settings.tagline}</p>
          <address className="mt-3 space-y-1 text-sm font-semibold not-italic text-cream/75">
            <p>📍 {settings.address}</p>
            <p>🕒 {settings.hours}</p>
            <p>
              📞{" "}
              <a href={`tel:${settings.phone}`} className="font-extrabold text-cream underline decoration-gold/50">
                {settings.phone}
              </a>
            </p>
            <p>
              ⭐ {settings.rating} on Google ({settings.reviewCount} reviews) · {settings.priceRange}
            </p>
          </address>

          <div className="mt-4 flex flex-wrap gap-2">
            <a href={directions} target="_blank" rel="noreferrer" className="btn-gold px-3 py-2 text-xs">
              Get Directions
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent("Assalam o Alaikum! I'd like to ask about Daylight Cafe.")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 font-display text-xs font-extrabold text-[#073b1e] shadow-[inset_0_2px_0_rgba(255,255,255,.4),0_3px_0_#128c7e]"
            >
              WhatsApp
            </a>
            <a
              href={settings.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-white/25 px-3 py-2 font-display text-xs font-extrabold text-cream transition hover:bg-white/10"
            >
              Instagram
            </a>
            <a
              href={settings.facebook}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-white/25 px-3 py-2 font-display text-xs font-extrabold text-cream transition hover:bg-white/10"
            >
              Facebook
            </a>
          </div>

          <p className="mt-4 text-[0.65rem] font-semibold text-cream/45">
            Payments: Cash on Delivery · JazzCash {settings.jazzcashNumber} · Easypaisa {settings.easypaisaNumber}
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl shadow-[0_20px_40px_-20px_rgba(0,0,0,.7)] ring-1 ring-white/15">
          <iframe
            title="Daylight Cafe Kharian location"
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-60 w-full md:h-full md:min-h-64"
          />
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-5xl flex-col items-center justify-between gap-1 border-t border-white/10 px-4 pt-4 text-[0.65rem] font-semibold text-cream/45 sm:flex-row sm:px-5">
        <p>© {new Date().getFullYear()} Daylight Cafe Kharian. All rights reserved.</p>
        <p>
          <a href="/admin" className="transition hover:text-gold-light">
            Staff login
          </a>{" "}
          · Made with 💚 in Kharian
        </p>
      </div>
    </footer>
  );
}
