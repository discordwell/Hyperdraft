// How the ships of a fight that begins come (asked for so, 2026-12-24). They are seen from the first picture on, small and far
// off, and come on while she still puts her last container away; her doors shut because of them; and when those are locked
// they are there. Each people comes in its own way. The Melk come in a gang, straight at her, faster and faster, are carried
// past their places and catch themselves. The Bitaxi stoop one after the other, each out of another corner, below their
// places and up again. The Court comes in one line, level, at one speed, and stops. A boss has a way of its own (`entry.ts`).

import type { People } from "../peoples.ts";
import { peopleOf } from "../peoples.ts";
import type { Spot } from "./arms-types.ts";

/** Where one is seen on its way. */
export type Seen = { readonly at: Spot; /** As a part of how large it will be. */ readonly size: number; /** In radians, beside how it hangs. */ readonly lean: number; /** How far it is still without its light. */ readonly dark: number; /** Brighter than it will be: its engines hold it. */ readonly flash: number; readonly over: boolean };
/** The page it comes over: how large, how far down its bar goes, and how large a ship's half is there. */
export type Over = { readonly w: number; readonly h: number; readonly bar: number; readonly z: number };

/** `takes`: seconds from where it sets out until it is there; `apart`: the next one is there so much later; `rests`: when nothing of it moves any more. */
type Manner = { readonly takes: number; readonly apart: number; readonly rests: number };
const MANNER: Readonly<Record<People, Manner>> = {
  melk: { takes: 0.46, apart: 0.07, rests: 0.5 },
  bitaxi: { takes: 0.66, apart: 0.1, rests: 0.5 },
  court: { takes: 0.95, apart: 0, rests: 0 },
};
/** How hard one that stops is felt, 0 to 1. */
const HARD: Readonly<Record<People, number>> = { melk: 0.16, bitaxi: 0, court: 0.3 };
/** One that is a fight by itself takes so many times as long to come, to stop and to settle, and is felt so much harder. */
const HEAVY = 1.6;
/** The first of them is there so long after the last leaf of her doors is locked, s. */
const LOCKED = 0.05;
/** What is written of them comes so long before the last one is there, s: it takes about as long to come. */
const NEARLY = 0.15;
/** They wait so long for her doors at the most, s. */
const HOLDS = 12;
/** How large they are seen when they are seen first, and how much nearer they come from there however long it takes. */
const FAR = 0.14, NEARER = 0.3, CREEPS = 1.3;

const share = (x: number): number => Math.max(0, Math.min(1, x));
const soft = (x: number): number => { const k = share(x); return k * k * (3 - 2 * k); };

export class Arrival {
  /** Each ship: whose it is, and which it is of those that come, the first to come first. */
  private readonly who: ReadonlyMap<string, { readonly people: People; readonly nth: number }>;
  /** What every length is multiplied by: the player's own pace. */
  private readonly quick: number;
  private readonly slow: number;
  private began: number | null = null;
  /** When the first of them is to be there; null: her doors have not begun to fall. */
  private due: number | null = null;
  private readonly stopped = new Set<string>();

  constructor(ships: readonly { readonly id: string; readonly kind: string }[], quick: number, heavy: boolean) {
    this.quick = quick; this.slow = heavy ? HEAVY : 1; this.who = new Map(ships.map(({ id, kind }, nth) => [id, { people: peopleOf(kind) ?? "melk", nth }]));
  }
  has(id: string): boolean { return this.who.has(id); }
  /** `falls`: seconds since her doors began to fall, 0 while they stand open, Infinity when they are shut; `last`: when the last leaf is locked. */
  tells(now: number, falls: number, last: number): void {
    this.began ??= now;
    // Where no door falls, from one board of the lesson to the next, they come at once.
    const takes = Math.max(...[...this.who.values()].map(({ people }) => MANNER[people].takes)) * this.slow * this.quick;
    if (falls > 0) this.due ??= falls === Infinity ? now + takes : now - falls + last + LOCKED; else if (now - this.began > HOLDS) this.hurries(now);
  }
  /** Somebody has a hand up already: they are there as fast as they can be. */
  hurries(now: number): void { this.due = Math.min(this.due ?? Infinity, now + 0.3); }

  /** Seconds since it was to be there; before that, less than nothing. */
  private since(id: string, now: number): number {
    const { people, nth } = this.who.get(id)!;
    return this.due === null ? -Infinity : (now - this.due) / this.quick - nth * MANNER[people].apart;
  }
  /** Who came to a stop just now, each once: how hard that is felt, 0 to 1. */
  stops(now: number): readonly { readonly id: string; readonly hard: number }[] {
    return [...this.who].flatMap(([id, { people }]) => { if (this.stopped.has(id) || this.since(id, now) < 0) return []; this.stopped.add(id); return [{ id, hard: this.slow > 1 ? HARD[people] * 3 : HARD[people] }]; });
  }
  /** Of all of them: `one` has come to its place, and something can be done; `all` are as good as there, and what is written of them comes. */
  here(now: number): { readonly one: boolean; readonly all: boolean } {
    const since = [...this.who.keys()].map((id) => this.since(id, now));
    return { one: since.length === 0 || since.some((t) => t >= 0), all: since.every((t) => t >= -NEARLY) };
  }
  /** Where that ship is seen, whose place is `to`. */
  seen(id: string, to: Spot, now: number, page: Over): Seen {
    const { people, nth } = this.who.get(id)!, { slow } = this, takes = MANNER[people].takes * slow, t = this.since(id, now), left = share(-t / takes);
    // From where it sets out it is never seen to stop: it creeps on until then.
    const crept = NEARER * (1 - Math.exp(-Math.max(0, now - (this.began ?? now) - Math.max(0, takes + t) * this.quick) / CREEPS)), far = FAR + crept, u = 1 - left;
    const how = this[people](u, Math.max(0, t / slow), nth), size = far + (1 - far) * how.size, from = this.from(people, nth, to, page), way = far * 0.8 + (1 - far * 0.8) * how.way;
    return { at: { x: from.x + (to.x - from.x) * way, y: from.y + (to.y - from.y) * way + how.falls * page.z }, size, lean: how.lean, dark: 0.35 * (1 - share(u / 0.4)), flash: how.flash, over: t >= MANNER[people].rests * slow };
  }
  /** The point of the sky out of which it comes. */
  private from(people: People, nth: number, to: Spot, { w, h, bar }: Over): Spot {
    if (people === "court") return { x: 0.9 * w, y: to.y };
    if (people === "bitaxi") return { x: Math.min(0.97 * w, to.x + (0.34 - 0.09 * (nth % 3)) * w), y: bar + (0.02 + 0.02 * ((nth * 2) % 3)) * h };
    return { x: (0.99 - 0.035 * (nth % 3)) * w, y: bar + (0.05 + 0.06 * ((nth * 2) % 3)) * h };
  }
  private melk(u: number, past: number, nth: number): How {
    const gone = u ** (2.1 + 0.3 * (nth % 2)), swings = Math.exp(-7 * past) * Math.sin(13 * past);
    return { way: gone + 0.075 * swings, size: gone + 0.13 * swings, falls: 0, lean: 0.1 * soft(u / 0.5) * Math.exp(-9 * past) - 0.34 * swings, flash: past > 0 ? Math.exp(-6 * past) : 0 };
  }
  private bitaxi(u: number, past: number, nth: number): How {
    // The bow goes down as it falls, and up as it catches itself.
    const way = soft(u) * 0.35 + (1 - (1 - u) ** 2.4) * 0.65, dips = Math.sin(Math.PI * share((u - 0.3) / 0.7)), rocks = Math.exp(-5 * past) * Math.sin(9 * past);
    return { way, size: soft(u) ** 1.15, falls: 58 * dips - 7 * rocks, lean: -(0.5 + 0.12 * (nth % 2)) * Math.sin(Math.PI * share(u / 0.72)) + 0.2 * Math.sin(Math.PI * share((u - 0.6) / 0.4)) + 0.05 * rocks, flash: 0 };
  }
  private court(u: number): How { return { way: u, size: u, falls: 0, lean: 0, flash: 0 }; }
}
/** `way`: how far it has come, 1 is its place; `falls`: how far below that way it is, in points of a page of the ordinary size. */
type How = { readonly way: number; readonly size: number; readonly falls: number; readonly lean: number; readonly flash: number };
