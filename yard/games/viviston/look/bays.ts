// Her open hold: a bay beside each of her five ribs, each of two storeys, one above the strip that goes along her middle and one below it, open to us and to the sky behind her. This is where everything in it stands: her containers, side by side, two in the upper storey first, then two in the lower one, then the others on the first, the pieces that her parts leave on her strip, and the machines that bays become when three pieces stand beside them.
// A blow hits one bay, and a hand takes the top box of one. Another body of her brings its own numbers (`body/make.py`), and nothing that draws or moves a thing in her asks for more than this. All in dots of her picture.
import type { Spot } from "../client/fight/arms-types.ts";
import { stacking } from "../fight/engine.ts";
import { BAYS, SEATS } from "../rules/reckon.ts";
import type { Colour, Tones } from "./hide.ts";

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
  /** a file of `art/` */ readonly picture: string; /** the same with no opening in her: what the leaves of her hatches are cut from. Left out, she has none */ readonly shut?: string; readonly w: number; readonly h: number; readonly across: number; readonly back: readonly (readonly [number, number])[];
  readonly columns: readonly { readonly high: Room; readonly low: Room; readonly wound: Room; readonly belly: number }[]; readonly roots: Roots;
  /** how far the seats at her last post go towards her head */ readonly neck?: number; /** the seats on the stem of her tail, from that end of her strip on */ readonly stem?: readonly Room[]; readonly hatch: Room; readonly eyes: Panes; readonly tones: Tones & { /** her strip, where the pieces stand */ readonly strip: Colour };
};
/** The rooms of its two storeys, the lower one first, and the places for containers in each and over her back, from the floor up. `closed`: her back goes on over it, and bears what stands there. */
export type Bay = { readonly closed: boolean; readonly belly: number; readonly storeys: readonly [Room, Room]; readonly places: readonly [readonly Place[], readonly Place[], readonly Place[]] };
/** `at`: by rib, 0 at her bow. `box`: how large a container is in all of them. */
export type Bays = { readonly at: readonly Bay[]; readonly box: { readonly wide: number; readonly high: number }; readonly roots: Roots; /** where a piece stands on her strip: from her tail on three beside each bay, then one at her neck where there is room for it */ readonly seats: readonly Room[]; /** and from the strip on towards the end of her tail, for more than those */ readonly stem: readonly Room[] };

/** How much wider a container is than it is high: as it is painted, or, where two stand beside one another, a short one. */
const LONG = 2.43, SHORT = 1.9;
/** So many places over her back above each bay. */
const DECK = 6;
/** Seats on the stem of her tail, where a body does not name them. */
const STEM = 4;
/** How much of the height of her strip a piece takes. */
const STANDS = 0.84;
/** The line of her back at this place along her. */
const lineAt = (back: Painted["back"], x: number): number => { const i = Math.max(1, back.findIndex(([at]) => at >= x)), [ax, ay] = back[i - 1]!, [bx, by] = back[i]!; return ay + (by - ay) * Math.max(0, Math.min(1, (x - ax) / (bx - ax))); };
/** The bays of a body. A container is as large as the smallest storey lets two rows of them be. */
export function baysOf({ columns, roots, across, back, neck, stem }: Pick<Painted, "columns" | "roots" | "across" | "back" | "neck" | "stem">): Bays {
  const all = columns.flatMap(({ low, high }) => [low, high]), room = Math.floor(Math.min(...all.map((r) => r.wide)) / across), high = Math.floor(Math.min(...all.map((r) => r.high)) / 2), tall = Math.min(high, Math.floor(room / SHORT)), box = { wide: Math.min(room, Math.round(tall * LONG)), high: tall };
  const at = columns.map(({ low, high, belly }): Bay => {
    const top = high.y - high.high / 2, over = lineAt(back, high.x), closed = over < top - 4;
    const stack = (x: number, from: number, many: number, deck: boolean): readonly Place[] => Array.from({ length: many }, (_, i) => ({ x: x + ((i % across) - (across - 1) / 2) * box.wide, y: from - (Math.floor(i / across) + 0.5) * box.high, ...box, deck }));
    return { closed, belly, storeys: [low, high], places: [stack(low.x, low.y + low.high / 2, 2, false), stack(high.x, high.y + high.high / 2, across * Math.floor(high.high / box.high), false), stack(high.x, closed ? over : top, DECK, true)] };
  });
  // Between the feet of two ribs, where her wounds open, as many seats as fit, and no two such feet are as far apart as the next two; nothing ever stands on one.
  const feet = columns.map((c) => c.wound).toReversed(), first = feet[0]!, ends = (f: Room, way: number): number => f.x + (way * f.wide) / 2, wide = (ends(feet[1]!, -1) - ends(first, 1)) / SEATS;
  const seat = (left: number, room: number, y: number, high: number): Room => ({ x: left + room / 2, y, wide: room, high: STANDS * high });
  const beside = feet.flatMap((f, i) => { const from = ends(f, 1), next = feet[i + 1], to = next === undefined ? (neck ?? from + SEATS * wide) : ends(next, -1), room = (to - from) / SEATS; return Array.from({ length: SEATS + (next === undefined && neck === undefined ? 1 : 0) }, (_, n) => seat(from + room * n, room, f.y, f.high)); });
  return { at, box, roots, seats: beside, stem: stem ?? Array.from({ length: STEM }, (_, n) => seat(ends(first, -1) - (n + 1) * wide, wide, first.y, first.high)) };
}

/** How far beside the first a second arm on the same rib grows. */
const BESIDE = 13;
/** Where two hands hang over the same bay: so far from its middle each, for what lies between two ribs. */
const SHARES = 0.2;
/** Where an arm stands: its root, where along her its hand hangs, and whether it grows on a rib under her and reaches up. */
export type Stand = Spot & { readonly hangs: number; readonly below: boolean };
/** The two ribs under her that arms grow on: however many there are, the second from her stern and the second from her bow. */
export const lowerOf = ({ below }: Roots): readonly Root[] => (below.length > 2 ? [below[1]!, below.at(-2)!] : below);
/** THE TABLE OF HER ARMS. The first of them stand on the ribs of her upper storey, one on each, from her stern on, and each hangs straight down over the open bay beside its own rib. The sixth and the seventh grow on ribs of her lower storey and reach straight up. Those after them stand on the upper ribs again and hang over the bay on the other side. So one more moves none of the others off its rib. Fewer than there are ribs stand in her middle. Null: she has no such hand (asked for so, 2026-12-23). */
export function standOf({ at: bays, roots }: Bays, i: number, many: number): Stand | null {
  if (i < 0) return null; const { above } = roots, below = lowerOf(roots), apart = (above.at(-1)!.x - above[0]!.x) / (above.length - 1), mids = bays.map((b) => b.storeys[1].x), /* to which side its own bay is: past the last rib there is one, or there is none */ own = mids.some((x) => x > above.at(-1)!.x) ? 1 : -1;
  const over = (x: number, way: number): number => mids.filter((m) => (m - x) * way > 0 && Math.abs(m - x) < apart).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0] ?? x + (way * apart) / 2;
  const all: readonly (Spot & { readonly bay: number; readonly below: boolean })[] = [...above.map(({ x, y }) => ({ x, y, bay: over(x, own), below: false })), ...below.map(({ x, y }) => ({ x, y, bay: over(x, own), below: true })), ...above.map(({ x, y }) => ({ x: x - own * BESIDE, y, bay: over(x, -own), below: false }))];
  const first = Math.max(0, Math.floor((above.length - many) / 2)), has = Array.from({ length: Math.min(many, above.length) }, (_, n) => first + n), order = [...has, ...all.map((_, n) => n).filter((n) => !has.includes(n))], one = all[order[i % all.length]!]!, taken = order.slice(0, Math.max(many, i + 1)).map((n) => all[n]!);
  return { x: one.x + BESIDE * Math.floor(i / all.length), y: one.y, below: one.below, hangs: one.bay + (taken.filter((q) => q.bay === one.bay && q.below === one.below).length > 1 ? Math.sign(one.x - one.bay) * SHARES * apart : 0) };
}
const nearest = (all: readonly Root[], x: number): Root => all.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
/** The upright an arm at this place grows out of. */
export const uprightAt = ({ roots }: Bays, x: number): Spot => { const u = nearest(roots.above, x); return { x: u.x + Math.max(-BESIDE, Math.min(BESIDE, 0.2 * (x - u.x))) / 2, y: u.y }; };

/** From where to where the hide goes at this place along her, between the bay before it and the one behind it; at her tail, as broad as to the other side. */
export function postOf({ at: bays }: Bays, x: number): readonly [number, number] {
  const all = bays.map((b) => b.storeys[1]), left = Math.max(...all.filter((q) => q.x < x).map((q) => q.x + q.wide / 2)), right = Math.min(...all.filter((q) => q.x > x).map((q) => q.x - q.wide / 2));
  return [Number.isFinite(left) ? left : 2 * x - right, Number.isFinite(right) ? right : 2 * x - left];
}

/** What is held before a rib hangs before the open bay beside it, over its floor, and her wound at the foot of the rib stays free (asked for so, 2026-12-23). */
export const frontOf = ({ at: bays }: Bays, rib: number): Spot => { const [, high] = bays[rib]!.storeys; return { x: high.x, y: high.y + 0.14 * high.high }; };

/** Where the piece of the `n`-th part stands on her strip, 0 at her tail. The first that finds no seat stands on the stem of her tail, and those after it further out. */
export const seatAt = ({ seats, stem }: Bays, n: number): Room => seats[n] ?? stem[Math.min(n - seats.length, stem.length - 1)]!;
/** The bay beside which this seat is, by its rib; null: at her neck or on the stem. */
export const besideOf = (n: number): number | null => { const from = Math.floor(n / SEATS); return from < BAYS ? BAYS - 1 - from : null; };

/** In which bay the container of this rack stands, while so many of them hold cargo: as they are stacked for a fight. */
export const bayOf = (rack: number, open: number = BAYS): number => { const all = stacking(open); return all[rack % all.length]!; };
/** Which two of a bay stand under her strip: the third and the fourth. The first two stand on it, where a hand from above is seen taking them, and any more on those (asked for so, 2026-12-23). */
const isLow = (nth: number): boolean => nth === 2 || nth === 3;
/** Where each of these racks' containers stands, while so many bays from her bow on hold cargo (`open`). Whatever is taken away, the others stay in their storey, on its floor or on one another; one that is away (`gone`) has the place it left. */
export function standsIn(bays: Bays, racks: readonly number[], { gone = new Set(), open = BAYS }: { readonly gone?: ReadonlySet<number>; readonly open?: number } = {}): ReadonlyMap<number, Place> {
  return new Map(bays.at.flatMap(({ places: [low, high, deck] }, i) => {
    const mine = racks.filter((r) => bayOf(r, open) === i).toSorted((a, b) => a - b);
    return [mine.filter((_, n) => isLow(n)), mine.filter((_, n) => !isLow(n))].flatMap((there, up) => {
      const all = up === 0 ? low : [...high, ...deck], last = all.at(-1)!;
      return there.map((rack) => { const n = there.filter((r) => r < rack && !gone.has(r)).length; return [rack, all[n] ?? { ...last, y: last.y - (n - all.length + 1) * last.high }] as const; });
    });
  }));
}
