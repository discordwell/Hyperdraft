// The run's dice: one seed, and a stream of its own for each kind of roll, so that a part taken or a port passed
// never changes what the chart, the signals or the next fight would have rolled.

export const STREAMS = ["chart", "wrecks", "people", "port", "quiet", "graveyard", "fight", "signals"] as const;
export type Stream = (typeof STREAMS)[number];

/** The seed, and how many times each stream has been rolled. */
export type Dice = { seed: number; rolled: Record<Stream, number> };

/** One roll from 0 up to 1. */
export type Die = () => number;

export const newDice = (seed: number): Dice => ({ seed, rolled: { chart: 0, wrecks: 0, people: 0, port: 0, quiet: 0, graveyard: 0, fight: 0, signals: 0 } });

/** Mixes numbers into one well-spread 32-bit number. */
function mix(...ns: readonly number[]): number {
  let h = 0x9e3779b9;
  for (const n of ns) {
    h = Math.imul(h ^ (n | 0), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    h ^= h >>> 16;
  }
  return h >>> 0;
}

/** The die of one stream. Rolling it counts the roll in `dice`, so a saved run goes on from the same place. */
export const die = (dice: Dice, stream: Stream): Die => () => mix(dice.seed, STREAMS.indexOf(stream) + 1, dice.rolled[stream]++) / 2 ** 32;

/** A die that belongs to no run, for tests and players. */
export function loose(seed: number): Die {
  let n = 0;
  return () => mix(seed, 0, n++) / 2 ** 32;
}

/** A whole number from `lo` to `hi`, both possible. */
export const whole = (d: Die, lo: number, hi: number): number => lo + Math.floor(d() * (hi - lo + 1));

export function pick<T>(d: Die, from: readonly T[]): T {
  if (from.length === 0) throw new Error("nothing to pick from");
  return from[Math.floor(d() * from.length)] as T;
}

/** One key of a table of weights. */
export function weigh<K extends string>(d: Die, weights: Readonly<Record<K, number>>): K {
  const all = Object.entries(weights) as [K, number][];
  let at = d() * all.reduce((sum, [, w]) => sum + w, 0);
  for (const [k, w] of all) if ((at -= w) < 0) return k;
  return (all.at(-1) as [K, number])[0];
}

/** Up to `n` different ones, in a random order. */
export function some<T>(d: Die, from: readonly T[], n: number): T[] {
  const left = [...from];
  const out: T[] = [];
  while (out.length < n && left.length > 0) out.push(...left.splice(Math.floor(d() * left.length), 1));
  return out;
}

/** The `n`th roll of a seed, for a state that counts its own. */
export const rollAt = (seed: number, n: number): number => mix(seed, 0, n) / 2 ** 32;
