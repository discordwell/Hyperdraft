// Where the numbers of her hands stand when several hold one thing: each on its own arm, none on another number and none on another arm, or none of them at all. Then what they have together stands at the thing, and each hand's own comes out as one points there (asked for so, 2026-12-24: "162" was a 16 and a 2).

import type { Spot } from "./arms-types.ts";
import type { Mark } from "./marks.ts";

export type Asks = {
  readonly id: string;
  /** Half as wide and half as high as its number is written. */ readonly wide: number; readonly high: number;
  /** The places on its own arm, the best first. */ readonly places: readonly Spot[];
  /** Its arm, from the hand to where it leaves her. */ readonly arm: readonly Spot[];
};
/** `gap`: so far apart are any two numbers, as half a figure is wide. `clear`: so far the edge of one keeps from the arm of another. `read`: what is read there already. `row`: where her bays begin, and what is let go of goes before a bay: no number of a hand on a ship is as low as that, or a container brought to it did not go to the ship (2026-12-26). */
export type Among = { readonly read: readonly Mark[]; readonly gap: number; readonly clear: number; readonly row?: { readonly left: number; readonly right: number; readonly top: number } };

const beside = (p: Spot, a: Spot, b: Spot): number => { const x = b.x - a.x, y = b.y - a.y, q = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1))); return Math.hypot(p.x - a.x - q * x, p.y - a.y - q * y); };
const toArm = (p: Spot, arm: readonly Spot[]): number => arm.reduce((least, b, i) => Math.min(least, beside(p, arm[i - 1] ?? b, b)), Infinity);
/** Whether a number here lies on none of what is read nor on the arm of another, and is nearer to its own arm than to that. */
const free = (a: Asks, p: Spot, all: readonly Asks[], { read, clear, row }: Among): boolean =>
  (row === undefined || p.x < row.left || p.x > row.right || p.y < row.top) && read.every((q) => Math.hypot(Math.max(0, Math.abs(q.x - p.x) - a.wide), Math.max(0, Math.abs(q.y - p.y) - a.high)) >= q.r) && all.every((b) => { if (b === a) return true; const far = toArm(p, b.arm); return far > a.wide + clear && far > toArm(p, a.arm) + clear; });
/** Whether two numbers stand apart. */
const apart = (a: Asks, p: Spot, b: Asks, q: Spot, gap: number): boolean => Math.abs(p.x - q.x) >= a.wide + b.wide + gap || Math.abs(p.y - q.y) >= a.high + b.high + gap / 2;

/** How many ways are tried at most: eight hands on one small ship are asked for sixty times a second. */
const TRIES = 1500;
/** A place for each, by their ids; null where not all of them have one. `had`: which place each had, kept as long as it is one. */
export function wrists(all: readonly Asks[], among: Among, had: ReadonlyMap<string, number> = new Map()): ReadonlyMap<string, number> | null {
  const open = all.map((a) => ({ a, at: a.places.flatMap((p, i) => (free(a, p, all, among) ? [i] : [])).toSorted((i, j) => (i === had.get(a.id) ? -1 : j === had.get(a.id) ? 1 : i - j)) })).toSorted((p, q) => p.at.length - q.at.length);
  const put = new Map<string, number>(), stood: { readonly a: Asks; readonly p: Spot }[] = []; let tries = 0;
  const next = (n: number): boolean => {
    const it = open[n]; if (it === undefined) return true;
    for (const i of it.at) {
      if (++tries > TRIES) return false; const p = it.a.places[i]!; if (!stood.every((q) => apart(it.a, p, q.a, q.p, among.gap))) continue;
      stood.push({ a: it.a, p }); if (next(n + 1)) { put.set(it.a.id, i); return true; } stood.pop();
    }
    return false;
  };
  return next(0) ? put : null;
}
/** As many of them as have a place, the first of all before the others. */
export function some(all: readonly Asks[], among: Among, had: ReadonlyMap<string, number> = new Map()): ReadonlyMap<string, number> {
  const whole = wrists(all, among, had); if (whole !== null) return whole;
  const put = new Map<string, number>(), stood: { readonly a: Asks; readonly p: Spot }[] = [];
  for (const a of all) { const i = a.places.findIndex((p) => free(a, p, all, among) && stood.every((q) => apart(a, p, q.a, q.p, among.gap))); if (i >= 0) { put.set(a.id, i); stood.push({ a, p: a.places[i]! }); } }
  return put;
}

/** What is seen of one thing that hands of hers hold. */
export type Held = {
  readonly on: string;
  /** The turn, whose hands these are and what grip each has: until one of these changes nothing is decided anew. */ readonly who: string;
  /** Its hands, the one that is pointed at first. */ readonly all: readonly Asks[];
  /** Whether it is a ship. What else several hold is small and rare, and has their numbers always. */ readonly ship: boolean;
  /** All of them have come, and their arms are drawn. */ readonly there: boolean;
  /** It is pointed at, for longer than a pointer that passes. */ readonly asked: boolean;
  /** Something is in the air, and nothing is decided. */ readonly busy: boolean;
};
type Nth = ReadonlyMap<string, number>;
type Stood = { /** What was decided last, and for whom. Null: nothing yet. */ readonly open: boolean | null; readonly who: string; /** At which of its places each number stands. */ readonly nth: Nth; /** The same while it is pointed at. */ readonly asked: Nth; /** Who rests there since when, for the next decision. */ readonly rests: { readonly who: string; readonly since: number } | null; /** Where its hands were in the picture before. */ readonly last: { readonly now: number; readonly at: ReadonlyMap<string, Spot> }; /** Since when something lies on a number. */ readonly lain: number | null };
const NONE: Nth = new Map();
/** Seconds: so long the hands rest before it is decided, so long something lies on a number before it steps aside, and so long it is on its way. */
const SETTLES = 0.35, LIES = 0.3, STEPS = 0.16;
/** So many of its own heights in a second a number is carried at most by an arm that rests: it sways with the ship. */
const SWAYS = 4;

/** On which ships the numbers of her hands stand, and where. It is decided for a whole ship once its hands have come to rest, and holds for as long as the same hands have the same grip on it: no arm that sways and no pointer that passes changes it (asked for so, 2026-12-24). */
export class Wrists {
  private readonly on = new Map<string, Stood>();
  private readonly steps = new Map<string, { readonly from: number; readonly to: number; readonly since: number }>();
  /** Only what is held is remembered. */
  forgets(but: ReadonlySet<string>): void { for (const id of this.on.keys()) if (!but.has(id)) this.on.delete(id); }
  /** Which place each of these numbers has now; whoever is not in it has none. */
  told({ on, who, all, ship, there, asked, busy }: Held, among: Among, now: number): Nth {
    const was = this.on.get(on) ?? { open: null, who, nth: NONE, asked: NONE, rests: null, last: { now, at: new Map<string, Spot>() }, lain: null }, palm = (q: Asks): Spot => q.places.at(-1)!, last = { now, at: new Map(all.map((q) => [q.id, palm(q)])) }, keep = (is: Partial<Stood>): void => void this.on.set(on, { ...was, last, ...is });
    // What stood stays, though it is no longer quite clear there, until something has lain on it for a moment: an arm that sways goes back.
    const loose: Among = { ...among, read: among.read.map((q) => ({ ...q, r: 0.55 * q.r })), gap: 0, clear: -1.6 * among.gap };
    const stays = (had: Nth): { readonly nth: Nth; readonly lain: number | null } => {
      if (all.every((q) => had.has(q.id))) { const is = wrists(all, loose, had); if (is !== null && all.every((q) => is.get(q.id) === had.get(q.id))) return { nth: had, lain: null }; const lain = was.lain ?? now; if (now - lain < LIES) return { nth: had, lain }; }
      return { nth: some(all, among, had), lain: null };
    };
    if (all.length === 1 || !ship) { const it = stays(was.nth); keep({ ...it, who, open: true }); return it.nth; }
    if (asked && was.open !== true) { const it = stays(was.asked); keep({ asked: it.nth, lain: it.lain }); return it.nth; }
    if (was.open !== null && (was.who === who || busy)) { if (!was.open) return NONE; const it = stays(was.nth); keep(it); return it.nth; }
    /* on a great one it lies on the hull, wherever that is */ const still = there && all.every((q) => { const p = was.last.at.get(q.id); return p !== undefined && Math.hypot(palm(q).x - p.x, palm(q).y - p.y) <= SWAYS * 2 * q.high * (now - was.last.now); });
    const rests = still && was.rests?.who === who ? was.rests : { who, since: now };
    if (now - rests.since > SETTLES) { const room = wrists(all, among, was.nth), /* there is room for all: then each that stands well stays where it is */ nth = room !== null && all.every((q) => was.nth.has(q.id)) && stays(was.nth).nth === was.nth ? was.nth : room; keep({ who, open: nth !== null, nth: nth ?? NONE, asked: NONE, rests: null, lain: null }); return nth ?? NONE; }
    // Until then as they stood: those of a ship that had none stay away.
    if (was.open === false) { keep({ rests }); return NONE; }
    const it = was.nth.size > 0 ? stays(was.nth) : { nth: wrists(all, among) ?? NONE, lain: null }; keep({ ...it, rests }); return it.nth;
  }
  /** Where a number stands that has this place: it steps aside along its arm, and does not jump. One that has lost its place goes out where it stood; one that never had any is at the wrist. */
  spot(a: Asks, to: number | undefined, now: number, calm: boolean): Spot {
    const had = this.steps.get(a.id); if (to === undefined) return a.places[had?.to ?? 0]!;
    const it = had?.to === to ? had : { from: calm ? to : (had?.to ?? to), to, since: now }; this.steps.set(a.id, it);
    const p = a.places[it.from]!, q = a.places[to]!, t = Math.min(1, (now - it.since) / STEPS), k = t * t * (3 - 2 * t); return { x: p.x + k * (q.x - p.x), y: p.y + k * (q.y - p.y) };
  }
}
