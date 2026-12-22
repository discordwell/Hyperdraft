// How sure a count is: the few tests a reading of a build rests on (reading.ts), each the chance that luck alone would
// show as much. Pure numbers; nothing here knows what a run is.

/** Things tried, and how many of them came off. */
export type Count = { readonly won: number; readonly runs: number };

/** "sure": luck alone would show as much less than once in 1000 readings; "likely": less than once in 20; else "close". */
export type Sure = "sure" | "likely" | "close";

export const sureOf = (p: number): Sure => (p < 0.001 ? "sure" : p < 0.05 ? "likely" : "close");

/**
 * The chance that luck alone takes the sum of these at least as far from 0 as it is, had each come out for or against by
 * the toss of a coin: the exact test of runs in pairs. Whole numbers.
 */
export function signFlip(ds: readonly number[]): number {
  const sizes = ds.map(Math.abs).filter((d) => d > 0);
  const most = sizes.reduce((s, d) => s + d, 0);
  /** The chance of each sum, from -most to most. */
  let chance = new Float64Array(2 * most + 1);
  chance[most] = 1;
  for (const d of sizes) {
    const next = new Float64Array(chance.length);
    chance.forEach((p, i) => {
      if (p === 0) return;
      next[i - d]! += p / 2;
      next[i + d]! += p / 2;
    });
    chance = next;
  }
  const seen = Math.abs(ds.reduce((s, d) => s + d, 0));
  return Math.min(1, chance.reduce((s, p, i) => (Math.abs(i - most) >= seen ? s + p : s), 0));
}

/** The items by a key each has, in the order the keys first come. */
export function groupBy<T, K>(xs: readonly T[], key: (x: T) => K): Map<K, T[]> {
  const out = new Map<K, T[]>();
  for (const x of xs) {
    const its = out.get(key(x));
    if (its === undefined) out.set(key(x), [x]);
    else its.push(x);
  }
  return out;
}

const logFactorials: number[] = [0];
function logFactorial(n: number): number {
  for (let i = logFactorials.length; i <= n; i++) logFactorials.push(logFactorials[i - 1]! + Math.log(i));
  return logFactorials[n]!;
}

/** Fisher's exact test, two-sided: the chance that luck alone splits the wins of `a` and `b` at least this unevenly. */
export function fisher(a: Count, b: Count): number {
  const n = a.runs + b.runs;
  const won = a.won + b.won;
  const ways = (k: number): number => {
    const parts = [k, a.runs - k, won - k, b.runs - won + k];
    return Math.exp(logFactorial(a.runs) + logFactorial(b.runs) + logFactorial(won) + logFactorial(n - won) - logFactorial(n) - parts.reduce((s, x) => s + logFactorial(x), 0));
  };
  const seen = ways(a.won);
  let p = 0;
  for (let k = Math.max(0, won - b.runs); k <= Math.min(a.runs, won); k++) if (ways(k) <= seen * (1 + 1e-9)) p += ways(k);
  return Math.min(1, p);
}

/** The chance of a value this far from 0 on a normal curve, both sides. */
export function beyond(z: number): number {
  // Abramowitz and Stegun 7.1.26: within 1.5e-7.
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
}

/** The fewest a side for the rank test's normal curve to hold. */
const RANKED = 8;

/** Mann and Whitney's rank test, two-sided, ties counted: the chance that luck alone puts one side this far ahead. */
export function rankTest(a: readonly number[], b: readonly number[]): number {
  if (a.length < RANKED || b.length < RANKED) return 1;
  const all = [...a, ...b];
  const rank = midranks(all);
  const n = all.length;
  const sum = a.reduce((s, x) => s + rank(x), 0);
  const ties = [...groupBy(all, (x) => x).values()].reduce((s, t) => s + t.length ** 3 - t.length, 0);
  const spread = Math.sqrt(((a.length * b.length) / 12) * (n + 1 - ties / (n * (n - 1))));
  if (spread === 0) return 1;
  return beyond(Math.max(0, Math.abs(sum - (a.length * (n + 1)) / 2) - 0.5) / spread);
}

/** Each value's place in the list, 1 the least, equals sharing the middle of theirs. */
export function midranks(xs: readonly number[]): (x: number) => number {
  const at = new Map<number, number>();
  const sorted = [...xs].sort((x, y) => x - y);
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j < sorted.length && sorted[j] === sorted[i]) j++;
    at.set(sorted[i]!, (i + 1 + j) / 2);
    i = j;
  }
  return (x) => at.get(x)!;
}

/** Holm's correction: each chance raised for how many were looked at, in the order given. */
export function holm(ps: readonly number[]): number[] {
  const order = ps.map((p, i) => ({ p, i })).sort((x, y) => x.p - y.p);
  const out: number[] = Array.from({ length: ps.length }, () => 1);
  let most = 0;
  order.forEach(({ p, i }, k) => (out[i] = most = Math.max(most, Math.min(1, p * (ps.length - k)))));
  return out;
}

/** The share of runs won that `won` of `runs` leaves room for, 95 times in 100 (Wilson). */
export function room({ won, runs }: Count): readonly [number, number] {
  if (runs === 0) return [0, 1];
  const z = 1.96;
  const den = 1 + (z * z) / runs;
  const mid = (won / runs + (z * z) / (2 * runs)) / den;
  const half = (z * Math.sqrt(((won / runs) * (1 - won / runs)) / runs + (z * z) / (4 * runs * runs))) / den;
  return [won === 0 ? 0 : mid - half, won === runs ? 1 : mid + half];
}
