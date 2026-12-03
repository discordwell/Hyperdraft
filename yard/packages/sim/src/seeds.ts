// The three seed pools (auto-balance rec 7: "Keep dev, confirm and frozen test
// seed pools, with the frozen pool used only at review stops"). Each is a
// fixed list of 10,000 run seeds; the lists are disjoint by construction (a
// different base per pool, far apart) and a test checks it. Never edit a list:
// results measured on one stay comparable only while it holds the same seeds.

export type PoolName = "dev" | "confirm" | "frozen";

const POOL_SIZE = 10_000;

function pool(base: number): readonly number[] {
  return Object.freeze(Array.from({ length: POOL_SIZE }, (_, i) => base + i * 7 + 3));
}

export const SEED_POOLS: Readonly<Record<PoolName, readonly number[]>> = {
  /** For tuning and day-to-day measurement. */
  dev: pool(1_000_000),
  /** A change found on dev is kept only if it holds here, under two policies. */
  confirm: pool(2_000_000),
  /** Review stops only. Never tune on it. */
  frozen: pool(9_000_000),
};

export function isPoolName(s: string): s is PoolName {
  return s === "dev" || s === "confirm" || s === "frozen";
}

/** The first `n` seeds of a pool (all of it at most), starting `from` into it. */
export function seedsOf(name: PoolName, n: number, from = 0): number[] {
  const list = SEED_POOLS[name];
  if (from + n > list.length) throw new Error(`pool ${name} holds ${list.length} seeds; asked for ${from}..${from + n}`);
  return list.slice(from, from + n);
}
