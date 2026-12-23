// Means with their 95% intervals, and shares with theirs.

export const mean = (xs: readonly number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((a, b) => a + b, 0) / xs.length);
/** Half the 95% interval of a mean. */
export const half = (xs: readonly number[]): number => {
  const m = mean(xs);
  return xs.length < 2 ? Number.NaN : 1.96 * Math.sqrt(xs.reduce((n, x) => n + (x - m) ** 2, 0) / (xs.length - 1) / xs.length);
};
export const f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "-");
export const f2 = (x: number): string => (Number.isFinite(x) ? x.toFixed(2) : "-");
export const pm = (xs: readonly number[], d = 1): string => `${mean(xs).toFixed(d)} ±${Number.isFinite(half(xs)) ? half(xs).toFixed(d) : "-"}`;
/** The same where the numbers come in groups that belong together, as the fights of one run do: the interval is that of the groups, and none is said of fewer than five. */
export const pmBy = (xs: readonly number[], groups: readonly (string | number)[], d = 1): string => {
  const m = mean(xs), off = new Map<string | number, number>();
  xs.forEach((x, i) => off.set(groups[i] as string | number, (off.get(groups[i] as string | number) ?? 0) + x - m));
  const k = off.size, h = k < 5 ? Number.NaN : (1.96 * Math.sqrt((k / (k - 1)) * [...off.values()].reduce((a, x) => a + x * x, 0))) / xs.length;
  return `${m.toFixed(d)} ±${Number.isFinite(h) ? h.toFixed(d) : "-"}`;
};
/** Wilson's 95% interval of a share, in hundredths. */
export const share = (k: number, n: number): string => {
  if (n === 0) return "-";
  const z = 1.96, p = k / n, c = (p + (z * z) / (2 * n)) / (1 + (z * z) / n), h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
  return `${k} of ${n} (${Math.round(100 * Math.max(0, c - h))} to ${Math.round(100 * Math.min(1, c + h))}%)`;
};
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
