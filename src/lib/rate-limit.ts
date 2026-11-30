import "server-only";
import { getSb, supabaseConfigured } from "./supabase/server";

const memory = new Map<string, { hits: number; start: number }>();

export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  if (supabaseConfigured()) {
    try {
      const { data, error } = await getSb().rpc("check_rate_limit", {
        p_key: key,
        p_max: max,
        p_window_seconds: windowSeconds,
      });
      if (!error) return data === true;
    } catch {
      /* fall through to the in-memory limiter */
    }
  }

  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now - entry.start > windowSeconds * 1000) {
    memory.set(key, { hits: 1, start: now });
    return true;
  }
  entry.hits += 1;
  return entry.hits <= max;
}
