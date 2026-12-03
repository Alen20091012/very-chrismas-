import { randomInt } from "@/lib/security";

// Fisher–Yates на crypto.randomInt. Возвращает пары [santa, recipient] или null.
// Условия: нет самонаблюдений, учтены запрещённые пары. Попытки повторяются.
export function draw(ids: string[], forbidden: Array<[string, string]> = [], attempts = 5000): Array<[string, string]> | null {
  if (ids.length < 3) return null;
  const bad = new Set(forbidden.map(([a, b]) => `${a}>${b}`));
  for (let t = 0; t < attempts; t++) {
    const r = [...ids];
    for (let i = r.length - 1; i > 0; i--) { const j = randomInt(i + 1); [r[i], r[j]] = [r[j], r[i]]; }
    if (ids.every((s, i) => s !== r[i] && !bad.has(`${s}>${r[i]}`))) return ids.map((s, i) => [s, r[i]]);
  }
  return null;
}
