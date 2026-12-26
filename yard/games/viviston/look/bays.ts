// Her open hold: a bay beside each of her five ribs, each of two halves, one above the strip that goes along her middle and one below it, and in each half two cubicles, open to us and to the sky behind her. Over the upper ones are the doors of her back. This is where everything in it stands: her containers, one to a cubicle, the pieces that her parts leave on her strip, and the machines that halves become when parts have grown into them (`rules/cubicles.ts`).
// A blow hits one bay. Another body of her brings its own numbers (`body/make.py`), and nothing that draws or moves a thing in her asks for more than this. All in dots of her picture.
import type { Spot } from "../client/fight/arms-types.ts";
import { BAYS, IN_BAY, SEATS } from "../rules/cubicles.ts";
import type { Doors } from "./doors.ts";
import type { Closed } from "./closed.ts";
import type { Colour, Tones } from "./hide.ts";

/** What a thing takes up: its middle, how wide and how high. */
export type Room = Spot & { readonly wide: number; readonly high: number };
/** Where a container stands. `deck`: outside her, in a cradle on her stem. From any of them it comes out towards us, over her rim, and then goes on its way (asked for so, 2026-12-23). */
export type Place = Room & { readonly deck: boolean };
/** Where an arm grows out of her: the middle of the top of a saddle, or of her underside, and how broad she is there: no foot is broader. */
export type Root = Spot & { readonly wide: number };
/** From her stern on, the roots over her back, out of which arms stand, and those under her, out of which they hang. No box ever stands before one. */
export type Roots = { readonly above: readonly Root[]; readonly below: readonly Root[] };
/** One of her eyes: the outline of a dark pane of hers, point after point round it, some equal way apart. All else is read from that (`eyes.ts`). */
export type Pane = readonly (readonly [number, number])[];
/** The great one at the side of her head, and the small ones all over her (asked for so, 2026-12-23). None: they are painted, or she has none. */
export type Panes = { readonly side: readonly Pane[]; readonly watch: readonly Pane[] };
/** A painted body in numbers, as `body/make.py` writes them. `back`: the line of her back with its doors open, over a bay from wall to wall; `armour`: the same with them shut. `columns`: by rib, 0 at her bow: its two halves, the strip where a blow opens her, and how far down her belly is. `cubicles`: for each bay, from her tail on, the clear inside of its four, two above and two below, the one nearer her tail first. */
export type Painted = {
  /** a file of `art/` */ readonly picture: string; /** the same body without the posts in the middle of her bays */ readonly bare: string; /** what is behind the openings in it: the walls of her holds */ readonly inside?: string; /** her roofs and doors at four moments, shut to open */ readonly moments?: readonly string[]; /** three of her arms asleep on her */ readonly naps?: string; readonly w: number; readonly h: number; readonly back: readonly (readonly [number, number])[]; readonly armour: readonly (readonly [number, number])[];
  /** what lies over her back */ readonly doors: Doors; /** the plates in the cubicles that are not open yet */ readonly closed: Closed;
  readonly columns: readonly { readonly high: Room; readonly low: Room; readonly wound: Room; readonly belly: number }[]; readonly cubicles: readonly (readonly Room[])[]; readonly roots: Roots;
  /** how large a container is */ readonly crate: { readonly wide: number; readonly high: number }; /** how far the seats at her last post go towards her head */ readonly neck?: number; /** the seats on the stem of her tail, from that end of her strip on */ readonly stem?: readonly Room[]; readonly hatch: Room; readonly eyes: Panes; readonly tones: Tones & { /** her strip, where the pieces stand */ readonly strip: Colour };
};
/** Its lower half and its upper one, and how far down her belly is there. */
export type Bay = { readonly belly: number; readonly storeys: readonly [Room, Room] };
/** `at`: by rib, 0 at her bow. `cubicles`: by their number (`rules/cubicles.ts`), the clear inside of each. `box`: how large a container is in all of them. */
export type Bays = { readonly at: readonly Bay[]; readonly cubicles: readonly Room[]; readonly box: { readonly wide: number; readonly high: number }; readonly roots: Roots; /** where a piece stands on her strip: from her tail on three beside each bay, then one at her neck where there is room for it */ readonly seats: readonly Room[]; /** and from the strip on towards the end of her tail, for more than those */ readonly stem: readonly Room[] };

/** Where the wound of a bay opens: in the strip between its two halves, at the end of that nearer her tail. In the wall beside the bay nobody who saw it first knew of which of the two it was (2026-12-26). */
export const cutIn = ({ high, wound }: Painted["columns"][number]): Room => ({ ...wound, x: high.x - high.wide / 2 + wound.wide / 2 + INSIDE });
const INSIDE = 3;
/** Seats on the stem of her tail, where a body does not name them. */
const STEM = 4;
/** How much of the height of her strip a piece takes. */
const STANDS = 0.84;
/** The bays of a body. */
export function baysOf({ columns, cubicles, roots, crate: box, neck, stem }: Pick<Painted, "columns" | "cubicles" | "roots" | "crate" | "neck" | "stem">): Bays {
  const at = columns.map(({ low, high, belly }): Bay => ({ belly, storeys: [low, high] }));
  // Between where the wound of a bay opens and the foot of the next rib, as many seats as fit; nothing ever stands on either.
  const feet = columns.map((c) => c.wound).toReversed(), opens = columns.map(cutIn).toReversed(), first = feet[0]!, ends = (f: Room, way: number): number => f.x + (way * f.wide) / 2, wide = (ends(feet[1]!, -1) - ends(opens[0]!, 1)) / SEATS;
  const seat = (left: number, room: number, y: number, high: number): Room => ({ x: left + room / 2, y, wide: room, high: STANDS * high });
  const beside = feet.flatMap((f, i) => { const from = ends(opens[i]!, 1), next = feet[i + 1], to = next === undefined ? (neck ?? from + SEATS * wide) : ends(next, -1), room = (to - from) / SEATS; return Array.from({ length: SEATS + (next === undefined && neck === undefined ? 1 : 0) }, (_, n) => seat(from + room * n, room, f.y, f.high)); });
  return { at, cubicles: cubicles.toReversed().flat(), box, roots, seats: beside, stem: stem ?? Array.from({ length: STEM }, (_, n) => seat(ends(first, -1) - (n + 1) * wide, wide, first.y, first.high)) };
}

/** From where to where the hide goes at this place along her, between the bay before it and the one behind it; at her tail, as broad as to the other side. */
export function postOf({ at: bays }: Bays, x: number): readonly [number, number] {
  const all = bays.map((b) => b.storeys[1]), left = Math.max(...all.filter((q) => q.x < x).map((q) => q.x + q.wide / 2)), right = Math.min(...all.filter((q) => q.x > x).map((q) => q.x - q.wide / 2));
  return [Number.isFinite(left) ? left : 2 * x - right, Number.isFinite(right) ? right : 2 * x - left];
}

/** What blocks for a rib stands over the open bay beside it, in a row of its own (`stand.ts`; asked for so, 2026-12-23). */
export const frontOf = ({ at: bays }: Bays, rib: number): Spot => { const [, high] = bays[rib]!.storeys; return { x: high.x, y: high.y }; };

/** Where the piece of the `n`-th part stands on her strip, 0 at her tail. The first that finds no seat stands on the stem of her tail, and those after it further out. */
export const seatAt = ({ seats, stem }: Bays, n: number): Room => seats[n] ?? stem[Math.min(n - seats.length, stem.length - 1)]!;

/** The frame of a cradle, how far its middle is from the wall of her last bay and from her strip, and how far it is to the next one, beside it and under it. */
const CRADLE = { wide: 92, high: 74, x: 148, y: -2, aside: 94, lower: 76, up: 36 } as const;
/** Where the cradle with this number hangs under her stem, 20 the first, and how high the two tendons that hold it go: up to behind her stem, or to the one over it. */
export function cradleAt({ at }: Bays, n: number): Room & { readonly holds: readonly [number, number] } {
  const i = n - BAYS * IN_BAY, col = i % 2, row = Math.floor(i / 2), last = at.at(-1)!.storeys, x = last[1].x - last[1].wide / 2 - CRADLE.x - CRADLE.aside * col, y = (last[0].y + last[1].y) / 2 + CRADLE.y - CRADLE.up * col + CRADLE.lower * row, top = y - CRADLE.high / 2;
  return { x, y, wide: CRADLE.wide, high: CRADLE.high, holds: row > 0 ? [top - 4, top - 4] : col === 0 ? [top - 106, top - 52] : [top - 116, top - 108] };
}
/** Where a container stands that is in the cubicle with this number: in the middle of it, on its floor. */
export function standsAt(bays: Bays, n: number): Place {
  const room = bays.cubicles[n], { box } = bays; if (room !== undefined) return { x: room.x, y: room.y + room.high / 2 - box.high / 2, ...box, deck: false };
  const out = cradleAt(bays, n); return { x: out.x, y: out.y + out.high / 2 - 8 - box.high / 2, ...box, deck: true };
}
