// Her open hold: a bay at each of her five ribs, each of two storeys with a level rib between them, open to us, to the sky behind her and at the top. This is where everything in it stands: containers two to a storey and then over her back, and every part that joined her in a storey of its own, from wall to wall.
// A blow hits one bay, and a hand takes the top box of one. Another design of her gets its own numbers here, and nothing that draws or moves a thing in her asks for more than this. All in dots of her picture.
import type { Spot } from "../client/fight/arms-types.ts";
import { STACKING } from "../fight/engine.ts";

/** What a thing takes up: its middle, how wide and how high. */
export type Room = Spot & { readonly wide: number; readonly high: number };
/** Where a container stands. `deck`: over her back. `out`: where it is free of her once it has been lifted out. */
export type Place = Room & { readonly deck: boolean; readonly out: Spot };
/** The rooms of its two storeys, the lower one first, and the places for containers in each and over her back, from the lowest up. */
export type Bay = { readonly storeys: readonly [Room, Room]; readonly places: readonly [readonly Place[], readonly Place[], readonly Place[]] };
/** Where an arm grows out of her: the middle of the top of a saddle, or of her underside, and how broad she is there: no foot is broader. */
export type Root = Spot & { readonly wide: number };
/** `at`: by rib, 0 at her bow. `roots`: from the stern on, those over her back, out of which arms stand, and those under her, out of which they hang. No box ever stands before one. */
export type Bays = { readonly at: readonly Bay[]; readonly roots: { readonly above: readonly Root[]; readonly below: readonly Root[] } };

/** A bay between two uprights. `floors`: how far down the floors of its storeys are, the lower one first, and `tops` how far up each goes: the lower one to the level rib, the upper one to her back. Whatever is in it comes out at the top. */
export function bay({ x, wide, floors, tops, box }: { readonly x: number; readonly wide: number; readonly floors: readonly [number, number]; readonly tops: readonly [number, number]; readonly box: { readonly wide: number; readonly high: number } }): Bay {
  const room = (i: 0 | 1): Room => ({ x, y: (floors[i] + tops[i]) / 2, wide, high: floors[i] - tops[i] });
  const stack = (from: number, many: number, deck: boolean): readonly Place[] => Array.from({ length: many }, (_, i) => { const y = from - (i + 0.5) * box.high; return { x, y, ...box, deck, out: { x, y: Math.min(tops[1], y) - box.high * 0.7 } }; });
  return { storeys: [room(0), room(1)], places: [stack(floors[0], 2, false), stack(floors[1], 2, false), stack(tops[1], 6, true)] };
}

/** How far beside the first a second arm on the same upright grows. */
const BESIDE = 13;
/** THE TABLE OF HER ARMS: on which upright the `i`-th of so many stands, from her stern on, whatever it reaches for. Up to as many as there are uprights each has its own, side by side in her middle, so that one more moves none of the others; with more they are spread evenly, and two share one. Null: no upright is left for it (asked for so, 2026-12-23). */
export function rootOf({ roots: { above: all } }: Bays, i: number, many: number): Spot | null {
  if (many <= all.length) return all[Math.floor((all.length - many) / 2) + i] ?? null;
  const nearest = (n: number): number => { const x = all[0]!.x + (n * (all.at(-1)!.x - all[0]!.x)) / (many - 1); return all.reduce((best, u, j) => (Math.abs(u.x - x) < Math.abs(all[best]!.x - x) ? j : best), 0); };
  if (i < 0 || i >= many) return null; const at = nearest(i), before = Array.from({ length: i }, (_, n) => n).filter((n) => nearest(n) === at).length; return { x: all[at]!.x + before * BESIDE, y: all[at]!.y };
}
/** The upright an arm at this place grows out of. */
export const uprightAt = ({ roots: { above } }: Bays, x: number): Spot => { const u = above.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)); return { x: u.x + Math.max(-BESIDE, Math.min(BESIDE, 0.2 * (x - u.x))) / 2, y: u.y }; };

/** In which bay the container of this rack stands: as they are stacked for a fight. */
export const bayOf = (rack: number): number => STACKING[rack % STACKING.length]!;
/** The berths of the parts: the lower storeys first, from the middle out, then the upper ones. From the eleventh on two share a storey (asked for so, 2026-12-23). */
const FIRST = [2, 0, 4, 1, 3] as const, STOREYS = 2 * FIRST.length;
const storeyOf = (berth: number): number => berth % STOREYS;
const at = (storey: number): { readonly bay: number; readonly up: 0 | 1 } => ({ bay: FIRST[storey % FIRST.length]!, up: storey < FIRST.length ? 0 : 1 });
/** Where the part with this berth stands, among all that are taken: with whom it shares a storey, side by side. */
export function roomIn(bays: Bays, berth: number, berths: readonly number[]): Room {
  const with_ = [...new Set([...berths, berth])].filter((b) => storeyOf(b) === storeyOf(berth)).sort((a, b) => a - b), { bay, up } = at(storeyOf(berth)), all = bays.at[bay]!.storeys[up], wide = all.wide / with_.length;
  return { ...all, wide, x: all.x + (with_.indexOf(berth) - (with_.length - 1) / 2) * wide };
}
/** Where each of these racks' containers stands. No part is moved for them: they stand in the storeys that are left and then over her back. Whatever is taken away, the others stand on the floor or on one another; one that is away (`gone`) has the place it left. */
export function standsIn(bays: Bays, racks: readonly number[], { gone = new Set(), berths = [] }: { readonly gone?: ReadonlySet<number>; readonly berths?: readonly number[] } = {}): ReadonlyMap<number, Place> {
  const here = racks.filter((r) => !gone.has(r)), full = new Set(berths.map(storeyOf).map((s) => { const { bay, up } = at(s); return `${bay} ${up}`; }));
  const left = bays.at.map(({ places: [low, high, deck] }, i) => [...(full.has(`${i} 0`) ? [] : low), ...(full.has(`${i} 1`) ? [] : high), ...deck]);
  return new Map(racks.map((rack) => {
    const i = bayOf(rack), all = left[i]!, up = here.filter((r) => r < rack && bayOf(r) === i).length, last = all.at(-1)!, more = up - all.length + 1;
    return [rack, all[up] ?? { ...last, y: last.y - more * last.high, out: { x: last.out.x, y: last.out.y - more * last.high } }] as const;
  }));
}
