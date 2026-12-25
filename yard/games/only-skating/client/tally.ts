// What her line comes to: the number beside it on the stone (kerb-line.tsx) and what that is the sum of. It is what the
// landing deals, the engine's own number, wherever all of them would take the same; where they wouldn't (one has a trick
// of hers in a frame), it is what holds for each of them, and the one she points at has his own.

import type { LandingItem, LineView } from "../mechanics/types.ts";

/** What comes into the sum after the tricks, their multiplier and the plain cards: a part of hers, a blessing, the board, the place, sand. */
export type Extra = { readonly sign: "+" | "×" | "−"; readonly n: number; readonly words: string };
export type Tally = { readonly total: number; readonly more: readonly Extra[] };

const LATER: ReadonlySet<LandingItem["what"]> = new Set(["part", "blessing", "board", "place", "mark", "sand"]);
const extraOf = (x: LandingItem): Extra => ({ sign: x.words.startsWith("×") ? "×" : x.what === "mark" || x.what === "sand" ? "−" : "+", n: x.n, words: x.words });
const same = (a: LandingItem, b: LandingItem): boolean => a.what === b.what && a.n === b.n && a.by === b.by;

/** The line's sum as it lies; `on`: on this foe. */
export function tallyOf(v: Pick<LineView, "lands" | "comes" | "points" | "times">, on: number | null = null): Tally {
  // Nobody to land on, for now or on this line: what it comes to is no less for it.
  if (v.lands.length === 0 && v.comes !== null) return { total: v.comes.deals, more: v.comes.items.filter((x) => LATER.has(x.what)).map(extraOf) };
  const his = on === null ? undefined : v.lands.find((l) => l.foe === on), all = his === undefined ? v.lands : [his];
  const more = (all[0]?.landing.items ?? []).filter((x) => LATER.has(x.what) && all.every((l) => l.landing.items.some((y) => same(x, y)))).map(extraOf);
  if (all.length > 0 && all.every((l) => l.landing.deals === all[0]!.landing.deals)) return { total: all[0]!.landing.deals, more };
  const sum = more.reduce((n, x) => (x.sign === "+" ? n + x.n : x.sign === "−" ? n - x.n : n * x.n), v.points.tricks * v.times.n + v.points.plain);
  return { total: Math.max(0, Math.floor(sum + 1e-9)), more };
}
