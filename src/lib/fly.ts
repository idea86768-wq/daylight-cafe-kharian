export function flyToCart(from: DOMRect) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.dispatchEvent(new CustomEvent("dlc-bump"));
    return;
  }

  const target = document.getElementById("cart-btn");
  if (!target) return;
  const to = target.getBoundingClientRect();

  const dot = document.createElement("span");
  dot.textContent = "+";
  dot.style.cssText = [
    "position:fixed",
    "left:0",
    "top:0",
    "z-index:80",
    "display:grid",
    "place-items:center",
    "width:28px",
    "height:28px",
    "border-radius:999px",
    "background:linear-gradient(180deg,#2f8a4a,#14532d)",
    "color:#fff",
    "font:800 18px/1 'Baloo 2',system-ui",
    "box-shadow:0 6px 14px rgba(11,58,30,.45)",
    "pointer-events:none",
    "will-change:transform",
  ].join(";");

  const inner = document.createElement("span");
  inner.style.cssText = "display:block;will-change:transform";
  inner.appendChild(dot);

  const startX = from.left + from.width / 2 - 14;
  const startY = from.top + from.height / 2 - 14;
  const endX = to.left + to.width / 2 - 14;
  const endY = to.top + to.height / 2 - 14;

  inner.style.transform = `translate(${startX}px, ${startY}px)`;
  document.body.appendChild(inner);

  const x = inner.animate(
    [{ transform: `translate(${startX}px, 0px)` }, { transform: `translate(${endX}px, 0px)` }],
    { duration: 700, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" },
  );
  const y = dot.animate(
    [
      { transform: "translateY(0)" },
      { transform: `translateY(${startY - 90}px)`, offset: 0.45 },
      { transform: `translateY(${endY}px)` },
    ],
    { duration: 700, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" },
  );

  void Promise.all([x.finished, y.finished]).finally(() => {
    inner.remove();
    window.dispatchEvent(new CustomEvent("dlc-bump"));
  });
}
