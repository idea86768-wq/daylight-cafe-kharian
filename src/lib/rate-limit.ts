import "server-only";

const memory = new Map<string, { hits: number; start: number }>();

export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now - entry.start > windowSeconds * 1000) {
    memory.set(key, { hits: 1, start: now });
    return true;
  }
  entry.hits += 1;
  return entry.hits <= max;
}
