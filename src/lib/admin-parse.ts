/** Parses "2x Large Pizza" / "Large Pizza" lines into offer bundle items. */
export function parseQtyItems(text: unknown): { name: string; qty: number }[] {
  if (typeof text !== "string") return [];
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d{1,2})\s*[x×]\s*(.+)$/i);
      if (match) {
        return {
          qty: Math.min(99, Math.max(1, Number(match[1]) || 1)),
          name: match[2].trim().slice(0, 80),
        };
      }
      return { qty: 1, name: line.slice(0, 80) };
    })
    .filter((item) => item.name.length > 0)
    .slice(0, 20);
}

export function parsePairs(text: unknown): [string, number][] {
  if (typeof text !== "string") return [];
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, pricePart] = line.split(":");
      const name = (namePart ?? "").trim().slice(0, 60);
      const price = Math.max(0, Math.floor(Number((pricePart ?? "").trim()) || 0));
      return [name, price] as [string, number];
    })
    .filter(([name]) => name.length > 0)
    .slice(0, 20);
}
