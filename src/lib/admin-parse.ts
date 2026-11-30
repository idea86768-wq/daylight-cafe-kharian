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
