// Her open hold: a bay at each of her five ribs, each of two storeys, open to us and to the sky behind her. This is where everything in it stands: containers two high in a storey, one or two beside one another, the lower storey first and then over her back, and every part that joined her in a storey of its own, from wall to wall.
// A blow hits one bay, and a hand takes the top box of one. Another body of her brings its own numbers (`body/make.py`), and nothing that draws or moves a thing in her asks for more than this. All in dots of her picture.
import type { Spot } from "../client/fight/arms-types.ts";
import { STACKING } from "../fight/engine.ts";
import type { Tones } from "./hide.ts";

/** What a thing takes up: its middle, how wide and how high. */
export type Room = Spot & { readonly wide: number; readonly high: number };
/** Where a container stands. `deck`: over her back. From any of them it comes out towards us, over her rim, and then goes on its way (asked for so, 2026-12-23). */
export type Place = Room & { readonly deck: boolean };
/** Where an arm grows out of her: the middle of the top of a saddle, or of her underside, and how broad she is there: no foot is broader. */
export type Root = Spot & { readonly wide: number };
/** From her stern on, the roots over her back, out of which arms stand, and those under her, out of which they hang. No box ever stands before one. */
export type Roots = { readonly above: readonly Root[]; readonly below: readonly Root[] };
/** One of her eyes: the outline of a dark pane of hers, point after point round it, some equal way apart. All else is read from that (`eyes.ts`). */
export type Pane = readonly (readonly [number, number])[];
/** The great one at the side of her head, the small ones all over her that keep watch, and those at the roots of her arms, each of which is its arm's (asked for so, 2026-12-23). None: they are painted, or she has none. */
export type Panes = { readonly side: readonly Pane[]; readonly watch: readonly Pane[]; readonly arm: readonly Pane[] };
/** A painted body in numbers, as `body/make.py` writes them. `across`: how many containers stand beside one another in a storey. `back`: the line of her back, over a bay that is open there from wall to wall. `columns`: by rib, 0 at her bow: its two storeys, the strip where a blow opens her, and how far down her belly is. */
export type Painted = {
  /** a file of `art/` */ readonly picture: string; readonly w: number; readonly h: number; readonly across: number; readonly back: readonly (readonly [number, number])[];
  readonly columns: readonly { readonly high: Room; readonly low: Room; readonly wound: Room; readonly belly: number }[]; readonly roots: Roots;
  readonly hatch: Room; readonly eyes: Panes; readonly tones: Tones;
};
/** The rooms of its two storeys, the lower one first, and the places for containers in each and over her back, in the order they are filled. `closed`: her back goes on over it, and bears what stands there. */
export type Bay = { readonly closed: boolean; readonly belly: number; readonly storeys: readonly [Room, Room]; readonly places: readonly [readonly Place[], readonly Place[], readonly Place[]] };
/** `at`: by rib, 0 at her bow. `box`: how large a container is in all of them. */
export type Bays = { readonly at: readonly Bay[]; readonly box: { readonly wide: number; readonly high: number }; readonly roots: Roots };

/** How much wider a container is than it is high: as it is painted, or, where two stand beside one another, a short one. */
const LONG = 2.43, SHORT = 1.9;
/** So many places over her back above each bay. */
const DECK = 6;
/** The line of her back at this place along her. */
const lineAt = (back: Painted["back"], x: number): number => { const i = Math.max(1, back.findIndex(([at]) => at >= x)), [ax, ay] = back[i - 1]!, [bx, by] = back[i]!; return ay + (by - ay) * Math.max(0, Math.min(1, (x - ax) / (bx - ax))); };
/** The bays of a body. A container is as large as the smallest place lets so many stand in it. */
export function baysOf({ columns, roots, across, back }: Pick<Painted, "columns" | "roots" | "across" | "back">): Bays {
  const all = columns.flatMap(({ low, high }) => [low, high]), room = Math.floor(Math.min(...all.map((r) => r.wide)) / across), high = Math.floor(Math.min(...all.map((r) => r.high)) / 2), tall = Math.min(high, Math.floor(room / SHORT)), box = { wide: Math.min(room, Math.round(tall * LONG)), high: tall };
  const at = columns.map(({ low, high, belly }): Bay => {
    const top = high.y - high.high / 2, over = lineAt(back, high.x), closed = over < top - 4;
    const stack = (x: number, from: number, many: number, deck: boolean): readonly Place[] => Array.from({ length: many }, (_, i) => ({ x: x + ((i % across) - (across - 1) / 2) * box.wide, y: from - (Math.floor(i / across) + 0.5) * box.high, ...box, deck }));
    return { closed, belly, storeys: [low, high], places: [stack(low.x, low.y + low.high / 2, 2 * across, false), stack(high.x, high.y + high.high / 2, 2 * across, false), stack(high.x, closed ? over : top, DECK, true)] };
  });
  return { at, box, roots };
}

/** How far beside the first a second arm on the same upright grows. */
const BESIDE = 13;
/** THE TABLE OF HER ARMS: on which root over her back the `i`-th of so many stands, from her stern on, whatever it reaches for. Up to as many as there are roots each has its own, side by side in her middle, so that one more moves none of the others; with more they are spread evenly, and two share one. Null: none is left for it (asked for so, 2026-12-23). */
export function rootOf({ roots: { above: all } }: Bays, i: number, many: number): Spot | null {
  if (many <= all.length) return all[Math.floor((all.length - many) / 2) + i] ?? null;
  const whose = (n: number): number => Math.floor(((n + 0.5) * all.length) / many);
  if (i < 0 || i >= many) return null; const at = whose(i), before = Array.from({ length: i }, (_, n) => n).filter((n) => whose(n) === at).length; return { x: all[at]!.x + before * BESIDE, y: all[at]!.y };
}
const nearest = (all: readonly Root[], x: number): Root => all.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
/** The root under her belly that is nearest to this place. Null: no arm of hers comes from below. */
export const under = ({ roots }: Bays, x: number): Root | null => (roots.below.length === 0 ? null : nearest(roots.below, x));
/** The upright an arm at this place grows out of. */
export const uprightAt = ({ roots }: Bays, x: number): Spot => { const u = nearest(roots.above, x); return { x: u.x + Math.max(-BESIDE, Math.min(BESIDE, 0.2 * (x - u.x))) / 2, y: u.y }; };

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
    return [rack, all[up] ?? { ...last, y: last.y - more * last.high }] as const;
  }));
}
