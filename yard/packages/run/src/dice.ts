// The run's dice: one seed, and a stream of its own for each kind of roll, so that a card taken or a shop skipped
// never changes what the chart, the events or the next fight would have rolled.

/** The seed, and how many times each stream has been rolled. */
export type Dice = { readonly seed: number; readonly rolled: Record<string, number> };

/** One roll from 0 up to 1. */
export type Die = () => number;

export const newDice = (seed: number): Dice => ({ seed, rolled: {} });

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

/** The streams of the package's own rolls are known by their place here; a game's own, by its name. */
const OURS = ["map", "rewards", "artifacts", "shop", "fight", "events"];
const numberOf = (stream: string): number => OURS.indexOf(stream) + 1 || mix(...[...stream].map((c) => c.charCodeAt(0)));

/** The die of one stream; a game may name streams of its own. Rolling it counts the roll in `dice`, so a saved run goes on from the same place. */
export function die(dice: Dice, stream: string): Die {
  const n = numberOf(stream);
  return () => {
    const rolled = dice.rolled[stream] ?? 0;
    dice.rolled[stream] = rolled + 1;
    return mix(dice.seed, n, rolled) / 2 ** 32;
  };
}

/** How many rolls were made: more than before means that something hidden came into sight. */
export const rolls = (dice: Dice): number => Object.values(dice.rolled).reduce((a, b) => a + b, 0);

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
