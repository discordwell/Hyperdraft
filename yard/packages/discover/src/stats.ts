// Paired statistics. Every claim the tool makes is a mean of paired differences with its interval (owner-ledger P4:
// "A win-rate difference is trusted only on paired seeds with its interval").

export type Est = { readonly mean: number; readonly se: number; readonly lo: number; readonly hi: number; readonly n: number };

/** Two-sided 95% t quantiles by degrees of freedom; 1.96 beyond the table. */
const T95 = [12.71, 4.3, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23, 2.2, 2.18, 2.16, 2.14, 2.13, 2.12, 2.11, 2.1, 2.09, 2.09, 2.08, 2.07, 2.07, 2.06, 2.06, 2.06, 2.05, 2.05, 2.05, 2.04];

export function t95(df: number): number {
  if (df < 1) return Infinity;
  return df <= T95.length ? T95[df - 1]! : df < 60 ? 2.0 : 1.96;
}

export function estimate(xs: readonly number[]): Est {
  const n = xs.length;
  if (n === 0) return { mean: 0, se: Infinity, lo: -Infinity, hi: Infinity, n: 0 };
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  if (n === 1) return { mean, se: Infinity, lo: -Infinity, hi: Infinity, n };
  const v = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1);
  const se = Math.sqrt(v / n);
  const h = t95(n - 1) * se;
  return { mean, se, lo: mean - h, hi: mean + h, n };
}

/** The paired difference a - b, fight by fight. */
export function paired(a: readonly number[], b: readonly number[]): Est {
  const n = Math.min(a.length, b.length);
  const d: number[] = [];
  for (let i = 0; i < n; i++) d.push(a[i]! - b[i]!);
  return estimate(d);
}

/** a - b - c + d, fight by fight: what two changes together add beyond their sum. */
export function interaction(ab: readonly number[], a: readonly number[], b: readonly number[], none: readonly number[]): Est {
  const n = Math.min(ab.length, a.length, b.length, none.length);
  const d: number[] = [];
  for (let i = 0; i < n; i++) d.push(ab[i]! - a[i]! - b[i]! + none[i]!);
  return estimate(d);
}

/** Whether the interval lies wholly above (1) or below (-1) zero. */
export function sign(e: Est): -1 | 0 | 1 {
  return e.lo > 0 ? 1 : e.hi < 0 ? -1 : 0;
}

export function fmt(e: Est, digits = 1): string {
  const f = (x: number) => (Number.isFinite(x) ? x.toFixed(digits) : "?");
  return `${e.mean >= 0 ? "+" : ""}${f(e.mean)} [${f(e.lo)}, ${f(e.hi)}] n=${e.n}`;
}

export function median(xs: readonly number[]): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** How far a value stands from its peers, in robust standard deviations (from the median absolute deviation); 0 when the peers do not vary. */
export function robustZ(xs: readonly number[]): (x: number) => number {
  const med = median(xs);
  const mad = median(xs.map((x) => Math.abs(x - med))) * 1.4826;
  return (x) => (mad === 0 ? 0 : (x - med) / mad);
}

/**
 * The size "far more than its peers" names: the peers' median plus `z` robust standard deviations. A claim flagged on
 * the working fights must reach it again on the held-out fights (DESIGN.md 4.2, item 4): the sign alone let a claim
 * that shrank to a third of its size stand.
 */
export function peerBar(xs: readonly number[], z = 3): number {
  const med = median(xs);
  return med + z * median(xs.map((x) => Math.abs(x - med))) * 1.4826;
}

export function quantile(xs: readonly number[], q: number): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * s.length)))]!;
}

/** A small deterministic generator (mulberry32) for the search's own choices; never the game's rolls. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Many noisy estimates of the same kind, each pulled toward their common mean by its own noise (empirical Bayes): an
 * estimate whose error is as large as the spread between the things measured says little, and the best of a hundred
 * such is mostly luck. Returns the shrunk means in order.
 */
export function shrink(ests: readonly Est[]): number[] {
  const ok = ests.filter((e) => Number.isFinite(e.se));
  if (ok.length < 3) return ests.map((e) => e.mean);
  const grand = ok.reduce((a, e) => a + e.mean, 0) / ok.length;
  const spread = ok.reduce((a, e) => a + (e.mean - grand) ** 2, 0) / (ok.length - 1);
  const noise = ok.reduce((a, e) => a + e.se ** 2, 0) / ok.length;
  const between = Math.max(0, spread - noise);
  return ests.map((e) => (Number.isFinite(e.se) ? grand + ((e.mean - grand) * between) / (between + e.se ** 2 || 1) : grand));
}
