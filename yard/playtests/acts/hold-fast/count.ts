// Means with their 95% intervals, and shares with theirs. A table is read as if every number in it were sure: so each interval holds
// for few, and where there are too few it says so.

export const mean = (xs: readonly number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((a, b) => a + b, 0) / xs.length);
/** How many deviations 95% of the cases lie within, told from `n` values: near 2 for many, far more for few (Student's t). */
const within = (n: number): number => {
  const v = n - 1, z = 1.959964, few = [Number.NaN, 12.706, 4.303, 3.182, 2.776];
  return v < few.length ? (few[v] ?? Number.NaN) : z + (z ** 3 + z) / (4 * v) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * v ** 2) + (3 * z ** 7 + 19 * z ** 5 + 17 * z ** 3 - 15 * z) / (384 * v ** 3);
};
/** Half the 95% interval of a mean. */
export const half = (xs: readonly number[]): number => {
  const m = mean(xs);
  return within(xs.length) * Math.sqrt(xs.reduce((n, x) => n + (x - m) ** 2, 0) / (xs.length - 1) / xs.length);
};
export const f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "-");
export const f2 = (x: number): string => (Number.isFinite(x) ? x.toFixed(2) : "-");
/** A mean and its interval as it is printed. None is said of fewer than five, nor where all are the same: that shows no spread, and few of them are no proof that there is none. */
const said = (m: number, h: number, n: number, d: number): string => (n === 0 ? "-" : `${m.toFixed(d)} ${n < 5 || !Number.isFinite(h) ? "±-" : h < 1e-9 ? "each" : `±${h.toFixed(d)}`}`);
export const pm = (xs: readonly number[], d = 1): string => said(mean(xs), half(xs), xs.length, d);
/** The same where the numbers come in groups that belong together, as the fights of one run do: the interval is that of the groups. */
export const pmBy = (xs: readonly number[], groups: readonly (string | number)[], d = 1): string => {
  const m = mean(xs), off = new Map<string | number, number>();
  xs.forEach((x, i) => off.set(groups[i] as string | number, (off.get(groups[i] as string | number) ?? 0) + x - m));
  const k = off.size;
  return said(m, (within(k) * Math.sqrt((k / (k - 1)) * [...off.values()].reduce((a, x) => a + x * x, 0))) / xs.length, xs.length === 0 ? 0 : k, d);
};
/** Wilson's 95% interval of a share. */
const wilson = (k: number, n: number): readonly [number, number] => {
  const z = 1.96, p = k / n, c = (p + (z * z) / (2 * n)) / (1 + (z * z) / n), h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
  return [Math.max(0, c - h), Math.min(1, c + h)];
};
const pct = (x: number): string => `${Math.round(100 * x)}`;
/** A share with its interval, in hundredths. */
export const share = (k: number, n: number): string => { if (n === 0) return "-"; const [l, h] = wilson(k, n); return `${k} of ${n} (${pct(l)} to ${pct(h)}%)`; };
/** Runs on either side under which no difference of two shares is told: one run won or lost would move it by more than ten in a hundred. */
export const FEW = 10;
const signed = (x: number): string => `${Math.round(100 * x) > 0 ? "+" : ""}${Math.round(100 * x) || 0}`;
/** How many in a hundred more won of these than of those, by Newcombe's interval from the two of Wilson: it holds for few, and where all or none won. */
export function apart(k: number, n: number, j: number, m: number): string {
  if (Math.min(n, m) < FEW) return "too few to tell";
  const [p, q] = [k / n, j / m], [pl, ph] = wilson(k, n), [ql, qh] = wilson(j, m);
  return `${signed(p - q)} (${signed(p - q - Math.hypot(p - pl, qh - q))} to ${signed(p - q + Math.hypot(ph - p, q - ql))})`;
}
/** The same of pairs, one way and the other from the same start: won by both, only by the one, only by the other, by neither. How many in a hundred more the other won. */
export function apartPaired(both: number, one: number, other: number, none: number): string {
  const n = both + one + other + none;
  if (n < FEW) return "too few to tell";
  const [a, b] = [both + one, both + other], [p, q] = [a / n, b / n], [pl, ph] = wilson(a, n), [ql, qh] = wilson(b, n), all = a * (n - a) * b * (n - b), cross = both * none - one * other;
  const tie = all === 0 ? 0 : (cross > 0 ? Math.max(0, cross - n / 2) : cross) / Math.sqrt(all), off = (x: number, y: number): number => Math.sqrt(Math.max(0, x * x - 2 * tie * x * y + y * y));
  return `${signed(q - p)} (${signed(q - p - off(ph - p, q - ql))} to ${signed(q - p + off(p - pl, qh - q))})`;
}
/** Pairs in which only one of the two won: the exact two-sided chance that as uneven a split comes from nothing. */
export const sign = (a: number, b: number): number => {
  const n = a + b;
  let p = 0, c = 1;
  for (let i = 0; i <= n; i++) { if (i > 0) c = (c * (n - i + 1)) / i; if (i <= Math.min(a, b)) p += c; }
  return Math.min(1, (2 * p) / 2 ** n);
};
export const columns = (rows: readonly (readonly string[])[]): string => {
  const wide = (rows[0] ?? []).map((_, i) => Math.max(...rows.map((r) => (r[i] ?? "").length)));
  return rows.map((r) => r.map((c, i) => (i === 0 ? c.padEnd(wide[i] as number) : c.padStart(wide[i] as number))).join("  ").trimEnd()).join("\n");
};
