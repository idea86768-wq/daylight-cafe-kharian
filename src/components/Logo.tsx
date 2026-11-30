export default function Logo({
  light = false,
  compact = false,
  src = "",
}: {
  light?: boolean;
  compact?: boolean;
  src?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt="Daylight Cafe Kharian"
        className={compact ? "h-9 w-auto object-contain" : "h-11 w-auto object-contain"}
      />
    );
  }

  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
          light ? "bg-white/10 ring-1 ring-white/25" : "bg-white ring-1 ring-sand"
        } shadow-[inset_0_2px_0_#fff,0_3px_0_rgba(20,83,45,.15)]`}
      >
        <svg viewBox="0 0 40 40" className="h-7 w-7" role="img" aria-label="Steaming cup">
          <path
            d="M8 13h19v9a8 8 0 0 1-8 8h-3a8 8 0 0 1-8-8v-9Z"
            fill={light ? "#e2b878" : "#14532d"}
          />
          <path
            d="M27 15h3a4 4 0 0 1 0 8h-3"
            fill="none"
            stroke={light ? "#e2b878" : "#14532d"}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M12 11c0-2 2-2 2-4M18 11c0-2 2-2 2-4M24 11c0-2 2-2 2-4"
            fill="none"
            stroke={light ? "#fbf6ec" : "#b8864b"}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M6 34h24" stroke={light ? "#fbf6ec" : "#b8864b"} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span
          className={`block font-display text-[1.35rem] font-extrabold tracking-tight ${
            light ? "text-cream" : "text-forest"
          }`}
        >
          Daylight<span className="text-gold"> Cafe</span>
        </span>
        <span
          className={`mt-1 block font-display text-[0.62rem] font-bold uppercase tracking-[0.32em] ${
            light ? "text-gold-light" : "text-gold"
          }`}
        >
          Kharian
        </span>
      </span>
    </span>
  );
}
