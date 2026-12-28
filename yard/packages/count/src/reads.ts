// What whole runs, told turn by turn, say of great turns and of a trick: how large and how early, how often one turn takes
// half of all the foes had, how many runs have a trick together by the end of each act, and how often it goes off then.

import type { Trick } from "./goes.ts";
import { together } from "./goes.ts";
import type { Fight, Trail } from "./turns.ts";

export const middle = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)] ?? 0;
const share = (xs: readonly boolean[]): number => (xs.length === 0 ? 0 : xs.filter((x) => x).length / xs.length);
const topOf = (f: Fight): number => Math.max(0, ...f.turns.map((t) => t.did));

export type Great = {
  /** What a usual turn takes off the foes, by act. */
  readonly usual: Readonly<Record<number, number>>;
  /** A run's best turn against its own usual one: the middle run, and where half of them lie. */
  readonly times: readonly [number, number, number];
  /** Of the runs, in how many a turn of FAR times the act's usual one had come by the end of each act. */
  readonly by: Readonly<Record<number, number>>;
  /** Of the fights of each act and kind, in how many one turn took half of what the foes came with. */
  readonly half: Readonly<Record<string, number>>;
  /** The most cards played in one turn, in the middle run and in any. */
  readonly cards: readonly [number, number];
};
/** So many times the usual turn of its act is a great one. */
export const FAR = 4;

export function great(trails: readonly Trail[]): Great {
  const acts = [...new Set(trails.flatMap((t) => t.fights.map((f) => f.act)))].sort();
  const dids = (fs: readonly Fight[]): number[] => fs.flatMap((f) => f.turns.map((t) => t.did).filter((x) => x > 0));
  const usual = Object.fromEntries(acts.map((a) => [a, middle(dids(trails.flatMap((t) => t.fights.filter((f) => f.act === a))))]));
  const times = trails.filter((t) => t.fights.length > 0).map((t) => Math.max(0, ...dids(t.fights)) / Math.max(1, middle(dids(t.fights)))).sort((a, b) => a - b);
  const at = (q: number): number => times[Math.min(times.length - 1, Math.floor(q * times.length))] ?? 0;
  const first = trails.map((t) => t.fights.find((f) => topOf(f) >= FAR * usual[f.act]!)?.act ?? Infinity);
  const kinds = new Map<string, boolean[]>();
  for (const t of trails) for (const f of t.fights) {
    const k = `${f.act} ${f.tier}`;
    kinds.set(k, [...(kinds.get(k) ?? []), topOf(f) >= f.foes / 2]);
  }
  const most = trails.map((t) => Math.max(0, ...t.fights.flatMap((f) => f.turns.map((x) => x.plays))));
  return { usual, times: [at(0.25), at(0.5), at(0.75)], by: Object.fromEntries(acts.map((a) => [a, share(first.map((x) => x <= a))])), half: Object.fromEntries([...kinds].sort().map(([k, v]) => [k, share(v)])), cards: [middle(most), Math.max(0, ...most)] };
}

export type Earned = {
  readonly runs: number;
  readonly won: number;
  /** Of all runs, those that had it together by the end of each act; a run that ended before had it not. */
  readonly by: Readonly<Record<number, number>>;
  /** Fights gone into with it together, and in how many of them one turn took half of what the foes had; the same acts without it, by whoever takes what is good. */
  readonly fights: number;
  readonly off: number;
  readonly without: number;
  /** Fights won a run. */
  readonly far: number;
};

export function earned(trick: Trick, trails: readonly Trail[], base: readonly Trail[]): Earned {
  const acts = [...new Set(base.flatMap((t) => t.fights.map((f) => f.act)))].sort();
  const had = trails.map((t) => t.fights.find((f) => together(trick, f.deck, f.things))?.act ?? Infinity);
  const withIt = trails.flatMap((t) => t.fights.filter((f) => together(trick, f.deck, f.things)));
  const off = (fs: readonly Fight[]): boolean[] => fs.map((f) => topOf(f) >= f.foes / 2);
  // The same acts, each weighed as often as the trick was there in it.
  const by = new Map(acts.map((a) => [a, share(off(base.flatMap((t) => t.fights.filter((f) => f.act === a && f.tier !== "boss"))))]));
  const plain = withIt.filter((f) => f.tier !== "boss");
  return {
    runs: trails.length,
    won: trails.filter((t) => t.won).length,
    // It is seen at the door of the next fight, so what was found after an act's last one counts for the next act.
    by: Object.fromEntries(acts.map((a) => [a, share(had.map((x) => x <= a))])),
    fights: plain.length,
    off: share(off(plain)),
    without: plain.length === 0 ? 0 : plain.reduce((s, f) => s + (by.get(f.act) ?? 0), 0) / plain.length,
    far: trails.reduce((s, t) => s + t.fights.length - (t.won ? 0 : 1), 0) / Math.max(1, trails.length),
  };
}

/** How often each piece was laid out for nothing and how often it was taken then; pages looked at twice count once. */
export function offered(trails: readonly Trail[]): Map<string, { of: number; took: number; runs: number; held: number }> {
  const out = new Map<string, { of: number; took: number; runs: number; held: number }>();
  for (const t of trails) {
    const pages = new Map<string, { of: readonly string[]; took: Set<string> }>();
    for (const o of t.offers ?? []) {
      const key = `${o.act} ${[...o.of].sort().join(" ")}`;
      const p = pages.get(key) ?? { of: o.of, took: new Set<string>() };
      if (o.took !== null) p.took.add(o.took);
      pages.set(key, p);
    }
    const seen = new Set<string>();
    for (const p of pages.values()) for (const x of p.of) {
      const c = out.get(x) ?? { of: 0, took: 0, runs: 0, held: 0 };
      c.of++;
      if (p.took.has(x)) c.took++;
      if (!seen.has(x)) c.runs++;
      seen.add(x);
      out.set(x, c);
    }
  }
  return out;
}
