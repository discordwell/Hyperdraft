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

/** The same with few things behind it: the chance of a t this far from 0, both sides, with `df` degrees of freedom, a whole number. */
export function student(t: number, df: number): number {
  // Abramowitz and Stegun 26.7.3 and 26.7.4.
  const angle = Math.atan(Math.abs(t) / Math.sqrt(df));
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const odd = df % 2;
  let [term, sum] = [1, df === 1 ? 0 : 1];
  for (let k = 1; 2 * k <= df - 2 - odd; k++) sum += term *= (cos * cos * (2 * k - 1 + odd)) / (2 * k + odd);
  return Math.max(0, 1 - (odd === 1 ? (2 / Math.PI) * (angle + sin * cos * sum) : sin * sum));
}

/** A thing measured, and the lot it came in: what is in one lot has its luck in common. */
export type InLot = { readonly lot: number; readonly x: number };

/**
 * The chance that luck alone sets two means this far apart, where things came in lots and a lot may be on both sides.
 * The means are set side by side within each kind of thing, and what they differ by is added up by the kinds' weights,
 * which sum to 1.
 *
 * If nothing but luck did it, each lot could as well have come out the other way round: one on both sides with its two
 * halves changed over, one on a single side on the other. How far that throws the difference is what it is held against
 * (Student's t: his paired test where all lots are on both sides, his test of two samples where none is). So a few lots on
 * one side that chanced to be alike are not taken for a sure thing, and nothing is surer than all lots falling one way.
 */
export function apartInLots(kinds: readonly { readonly weight: number; readonly a: readonly InLot[]; readonly b: readonly InLot[] }[]): number {
  /** What a lot adds to each side's mean as it is, and what it would add to the other's. */
  type Lot = { a: number; b: number; aInB: number; bInA: number; in: Set<"a" | "b"> };
  const lots = new Map<number, Lot>();
  let apart = 0;
  for (const { weight, a, b } of kinds) {
    const sum = (xs: readonly InLot[]): number => xs.reduce((s, { x }) => s + x, 0);
    const mean = (sum(a) + sum(b)) / (a.length + b.length);
    apart += weight * (sum(a) / a.length - sum(b) / b.length);
    for (const [side, xs] of [["a", a], ["b", b]] as const)
      for (const { lot, x } of xs) {
        const its = lots.get(lot) ?? { a: 0, b: 0, aInB: 0, bInA: 0, in: new Set() };
        lots.set(lot, its);
        its.in.add(side);
        const [inA, inB] = [(weight * (x - mean)) / a.length, (weight * (x - mean)) / b.length];
        if (side === "a") [its.a, its.aInB] = [its.a + inA, its.aInB + inB];
        else [its.b, its.bInA] = [its.b + inB, its.bInA + inA];
      }
  }
  if (apart === 0) return 1;
  const all = [...lots.values()];
  const single = all.filter((l) => l.in.size === 1);
  const share = single.filter((l) => l.in.has("a")).length / Math.max(1, single.length);
  const thrown = all.reduce((s, l) => s + (l.in.size === 2 ? ((l.a - l.b) ** 2 + (l.bInA - l.aInB) ** 2) / 2 : l.in.has("a") ? share * l.a ** 2 + (1 - share) * l.aInB ** 2 : share * l.bInA ** 2 + (1 - share) * l.b ** 2), 0);
  const [n, z2] = [all.length, apart ** 2 / thrown];
  return Math.max(2 ** (1 - n), z2 >= n ? 0 : student(Math.sqrt((z2 * (n - 1)) / (n - z2)), n - 1));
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
