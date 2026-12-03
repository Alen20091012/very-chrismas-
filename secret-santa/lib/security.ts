import { createHash, randomBytes, randomInt } from "node:crypto";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");
export const emailHash = (email: string) => sha256(email.trim().toLowerCase());
export { randomInt };

// Простой лимитер в памяти. На Vercel каждый инстанс считает отдельно:
// для настоящей защиты от перебора подключите Upstash/Redis или таблицу в БД.
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, max = 10, windowMs = 60_000) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  return ++h.n <= max;
}
