// An event that is dug (2026-12-22; content/digs.ts): the face at the stop, what a swing at a block does, what woke, what
// the way out costs, and what each is worth. events.ts lists its acts and keeps which blocks she broke (`EventMet.dug`).
//
// Every swing is a noise on the act's count, the one the fights add to (noise/act.ts `hearInAct`). What a sleeper that
// goes ahead does in the next room is the noise's too (`sendAhead`). Nothing here has a rule of its own for either.
//
// What is known. Every block shows what kind of thing it holds, from the start, and who sleeps where. The one thing not
// known is how much gold lies in a block no open space touches yet: its range is (`Shown`). The face is drawn by the act's
// map, as the event itself is, and the amounts by the run's seed, which a search's futures change.

import type { Game, HubOffer, Json, RunState, Seed, Sim } from "../../../../packages/core/src/index.ts";
import { drawFrom, emitMech, rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { Change } from "../../content/events.ts";
import type { DigDef, DigKey } from "../../content/digs.ts";
import { DIGS, SWING_NOISE } from "../../content/digs.ts";
import { actOneFoeId } from "../../content/act1/foes.ts";
import type { ArrivalView } from "../noise/index.ts";
import { actNoisePrice, arrivalPrice, hearInAct } from "../noise/act.ts";
import { oneMore, sendAhead } from "../noise/index.ts";
import type { Wait } from "../types.ts";
import { COURSE } from "../types.ts";
import { change, getWord, keepsakesLeft, worth } from "./changes.ts";

// ---- the face ----------------------------------------------------------------------------------------------------------

/** What stands at a block of the face. */
export type Kind = "open" | "solid" | "stone" | "gold" | "prize" | "sleeper";
const LETTERS: Readonly<Record<string, Kind>> = { _: "open", "#": "solid", ".": "stone", g: "gold", "*": "prize", S: "sleeper" };

/** Something asleep: its block, and the blocks whose breaking it hears. */
export type Sleeper = { readonly at: number; readonly hears: readonly number[] };

/** A face read off its drawing: its size in blocks, what stands at each (row by row from the top left), and its sleepers. */
export type Site = { readonly w: number; readonly h: number; readonly kinds: readonly Kind[]; readonly sleepers: readonly Sleeper[] };

/** The blocks that share a side with one. */
export function beside(site: Pick<Site, "w" | "h">, at: number): number[] {
  const x = at % site.w, y = Math.floor(at / site.w);
  return [...(y > 0 ? [at - site.w] : []), ...(x > 0 ? [at - 1] : []), ...(x < site.w - 1 ? [at + 1] : []), ...(y < site.h - 1 ? [at + site.w] : [])];
}

const digs = (k: Kind): boolean => k === "stone" || k === "gold" || k === "prize";

export function siteOf(def: Pick<DigDef, "hears">, face: readonly string[]): Site {
  const w = face[0]?.length ?? 0, h = face.length;
  const kinds = face.flatMap((row) => [...row].map((c): Kind => {
    const k = LETTERS[c];
    if (k === undefined || row.length !== w) throw new Error(`content/digs.ts: a face holds "${row}"`);
    return k;
  }));
  const all = kinds.map((_, at) => at);
  const hears = (at: number): number[] =>
    def.hears === "touching" ? beside({ w, h }, at).filter((x) => digs(kinds[x]!)) : all.filter((x) => digs(kinds[x]!) && Math.floor(x / w) > Math.floor(at / w));
  return { w, h, kinds, sleepers: all.filter((at) => kinds[at] === "sleeper").map((at) => ({ at, hears: hears(at) })) };
}

/** The site at a stop: its face, and the blocks broken so far, in order. */
export type Dig = { readonly key: DigKey; readonly def: DigDef; readonly site: Site; readonly stop: string; readonly dug: readonly number[] };

export function digAt(run: Pick<RunState, "act">, drawn: Seed, stop: string, key: DigKey, dug: readonly number[]): Dig {
  const def: DigDef = DIGS[key];
  const face = drawFrom(drawn, rngKeys.event(run.act, stop, "face"), 0, def.faces, (f) => f.join("/"))!;
  return { key, def, site: siteOf(def, face), stop, dug };
}

/** Open space: what stood open, a block broken, and the hollow left by one that woke and went on ahead. */
export const openAt = (d: Dig, at: number, dug: readonly number[]): boolean =>
  d.site.kinds[at] === "open" || dug.includes(at) || (d.def.woken.k === "waits" && d.site.sleepers.some((s) => s.at === at && eyes(d, s, dug) >= d.def.wakes));

/** The blocks a swing reaches: each that touches open space. */
export const reach = (d: Dig, dug: readonly number[] = d.dug): number[] =>
  d.site.kinds.flatMap((k, at) => (digs(k) && !dug.includes(at) && beside(d.site, at).some((x) => openAt(d, x, dug)) ? [at] : []));

/** How far a sleeper's eyes have opened: the swings he heard, up to those that wake him. */
export const eyes = (d: Dig, s: Sleeper, dug: readonly number[] = d.dug): number => Math.min(d.def.wakes, s.hears.filter((x) => dug.includes(x)).length);

/** The sleepers awake, by their place in `Site.sleepers`. */
export const awake = (d: Dig, dug: readonly number[] = d.dug): number[] => d.site.sleepers.flatMap((s, i) => (eyes(d, s, dug) >= d.def.wakes ? [i] : []));

/** What the way out costs now: its noise, and the health what woke takes on the way. */
export function wayOut(run: Pick<RunState, "act">, d: Dig, dug: readonly number[] = d.dug): { readonly noise: number; readonly hp: number } {
  const { woken } = d.def;
  return { noise: d.def.climb ? dug.length : 0, hp: woken.k === "bites" ? awake(d, dug).length * woken.hp[run.act - 1]! : 0 };
}

// ---- what lies in it ---------------------------------------------------------------------------------------------------

/** What a chest holds for a run that has every keepsake an event may give. */
const EMPTY_CHEST = 40;

/** How many blocks a block lies below the first row: the depth its gold goes by. */
const deepAt = (site: Pick<Site, "w">, at: number): number => Math.floor(at / site.w);

/** What a block holds as she can tell: nothing, a change, or gold between two amounts. */
export type Shown = Change | { readonly k: "between"; readonly from: number; readonly to: number } | null;

/** What a block gives once broken. */
export function holds(game: Game, run: RunState, d: Dig, at: number): Change | null {
  const { gold, prize } = d.def;
  switch (d.site.kinds[at]) {
    case "gold": {
      const [from, to] = gold(deepAt(d.site, at));
      return { k: "gold", n: from + rollBelow(run.seed, rngKeys.event(run.act, d.stop, "gold"), at, to - from + 1) };
    }
    case "prize":
      return prize.k === "card" ? prize : keepsakesLeft(game, run).length > 0 ? prize : { k: "gold", n: EMPTY_CHEST };
    default:
      return null;
  }
}

/** What she can tell of a block: all of it once open space touches it, before that how much gold it may hold. */
export function shows(game: Game, run: RunState, d: Dig, at: number): Shown {
  if (d.site.kinds[at] !== "gold" || beside(d.site, at).some((x) => openAt(d, x, d.dug))) return holds(game, run, d, at);
  const [from, to] = d.def.gold(deepAt(d.site, at));
  return { k: "between", from, to };
}

/** What a swing at a block does: what it gives, its noise, whose eyes it opens, and who wakes of them. */
export type Swing = { readonly gives: Change | null; readonly noise: number; readonly stirs: readonly number[]; readonly wakes: readonly number[] };

export function swingAt(game: Game, run: RunState, d: Dig, at: number): Swing {
  const was = awake(d), after = awake(d, [...d.dug, at]);
  const stirs = d.site.sleepers.flatMap((s, i) => (s.hears.includes(at) && !was.includes(i) ? [i] : []));
  return { gives: holds(game, run, d, at), noise: SWING_NOISE, stirs, wakes: after.filter((i) => !was.includes(i)) };
}

/** Who goes to the next room for each one that wakes here, where what wakes goes on ahead, and how much heavier each after the first makes him. */
export const waiter = (d: Dig): { readonly wait: Wait; readonly grows: number } | null => (d.def.woken.k === "waits" ? { wait: { kind: actOneFoeId(d.def.woken.foe), level: 1 }, grows: d.def.woken.grows } : null);

/** Who would stand in the next room once one more wakes here, or null where what wakes stays. */
export function nextRoom(game: Game, run: RunState, d: Dig): ArrivalView | null {
  const w = waiter(d);
  return w === null ? null : oneMore(game, run, w.wait, w.grows, "next").who;
}

// ---- worth -------------------------------------------------------------------------------------------------------------

/** The deepest the plan looks, in swings, and how many ways it keeps at each. */
const PLAN = { swings: 9, ways: 24 } as const;

/**
 * What the site is worth to the run with these blocks broken, in the health the events' choices are weighed in
 * (changes.ts `worth`): what they gave, less the noise at the noise's own price, less what woke at the price of any
 * arrival, less the way out. It reads only what the page shows: gold no open space touches counts at its middle.
 */
function standing(game: Game, run: RunState, d: Dig, dug: readonly number[], price: { readonly noise: number; readonly waits: number }): number {
  const out = wayOut(run, d, dug);
  const got = dug.reduce((sum, at) => {
    if (d.dug.includes(at)) return sum;
    const x = shows(game, run, d, at);
    return sum + (x === null ? 0 : x.k === "between" ? worth(run, { k: "gold", n: (x.from + x.to) / 2 }) : worth(run, x));
  }, 0);
  return got + worth(run, { k: "hp", n: -out.hp }) - price.noise * (dug.length * SWING_NOISE + out.noise) - price.waits * awake(d, dug).length;
}

/**
 * The worth of a swing at each block she can reach: the best she could make of the site by starting with it, against
 * walking on now. A block of plain stone on the way to the heart is worth what the way is.
 */
export function swingWorths(game: Game, run: RunState, d: Dig): ReadonlyMap<number, number> {
  const w = waiter(d);
  const price = { noise: actNoisePrice(game, run), waits: w === null ? 0 : arrivalPrice(game, run, w.wait.kind, w.wait.level) };
  const now = standing(game, run, d, d.dug, price);
  const best = new Map<number, number>();
  type Way = { readonly first: number; readonly dug: readonly number[]; readonly v: number };
  let ways: Way[] = [{ first: -1, dug: d.dug, v: now }];
  for (let n = 0; n < PLAN.swings && ways.length > 0; n++) {
    const next = new Map<string, Way>();
    for (const way of ways)
      for (const at of reach(d, way.dug)) {
        const first = way.first === -1 ? at : way.first;
        const dug = [...way.dug, at];
        const id = `${first}:${[...dug].sort((a, b) => a - b).join()}`;
        if (next.has(id)) continue;
        const v = standing(game, run, d, dug, price);
        next.set(id, { first, dug, v });
        best.set(first, Math.max(best.get(first) ?? -Infinity, v - now));
      }
    ways = [...next.values()].sort((a, b) => b.v - a.v).slice(0, PLAN.ways);
  }
  return best;
}

// ---- its acts ----------------------------------------------------------------------------------------------------------

/** A swing at a block, as the course's act: `event:<event>:b<block>`. */
export const swingPayload = (event: string, at: number): string => `event:${event}:b${at}`;
/** Walking on from a site. */
export const outPayload = (event: string): string => `event:${event}:out`;

/** Where a block lies, as the text game says it: "row 2, block 3", from the top left. */
export const blockWords = (site: Pick<Site, "w">, at: number): string => `row ${Math.floor(at / site.w) + 1}, block ${(at % site.w) + 1}`;

const and = (xs: readonly string[]): string => xs.join(", and ");
const noiseWords = (n: number): string => `${n} noise`;

/** What a swing costs, in words: its noise, and what it stirs or wakes. */
export function swingPrice(game: Game, run: RunState, d: Dig, at: number): string {
  const s = swingAt(game, run, d, at);
  const stirs = s.stirs.length - s.wakes.length;
  return and([
    noiseWords(s.noise),
    ...(stirs > 0 ? [stirs === 1 ? "a sleeper opens an eye" : `${stirs} sleepers open an eye`] : []),
    ...(s.wakes.length > 0 ? [`${s.wakes.length === 1 ? "one wakes" : `${s.wakes.length} wake`}`] : []),
  ]);
}

/** What walking on costs now, in words: "nothing", or the climb. */
export function outPrice(run: RunState, d: Dig): string {
  const { noise, hp } = wayOut(run, d);
  return noise === 0 && hp === 0 ? "nothing" : and([noiseWords(noise), ...(hp > 0 ? [`${hp} health`] : [])]);
}

/** The site's acts: a swing at each block she can reach, best first, and walking on, always the first or the second. */
export function digMenu(game: Game, run: RunState, d: Dig, event: { readonly id: string; readonly name: string }): HubOffer[] {
  const worths = swingWorths(game, run, d);
  const swings = [...worths].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const offers = swings.map(([at]): HubOffer => {
    const gives = holds(game, run, d, at);
    return { payload: swingPayload(event.id, at), name: `${event.name}: dig ${blockWords(d.site, at)}`, price: swingPrice(game, run, d, at), gives: gives === null ? "nothing" : getWord(game, run, gives), forced: true };
  });
  const out: HubOffer = { payload: outPayload(event.id), name: `${event.name}: ${d.def.climb && d.dug.length > 0 ? "Climb out" : "Walk on"}`, price: outPrice(run, d), forced: true };
  const lead = (swings[0]?.[1] ?? 0) > 0 ? 1 : 0;
  return [...offers.slice(0, lead), out, ...offers.slice(lead)];
}

/** What an act at a site leaves: the course's run state, the blocks broken, the keepsake it gave, and whether she has gone on. */
export type DigDone = { readonly r: Json | null; readonly dug: readonly number[]; readonly got?: string; readonly on: boolean };

/** Takes one of the site's acts; null where the site does not take it now. */
export function digApply(sim: Sim, r: Json | null, d: Dig, event: string, payload: string): DigDone | null {
  const { game } = sim;
  const { run } = sim.state;
  if (payload === outPayload(event)) {
    const { noise, hp } = wayOut(run, d);
    if (noise > 0) {
      hearInAct(game, run, noise);
      emitMech(sim, COURSE, "climbed", noise);
    }
    return { r: hp > 0 ? change(sim, r, d.stop, { k: "hp", n: -hp }, { n: 0 }) : r, dug: d.dug, on: true };
  }
  const at = reach(d).find((x) => swingPayload(event, x) === payload);
  if (at === undefined) return null;
  const s = swingAt(game, run, d, at);
  hearInAct(game, run, s.noise);
  emitMech(sim, COURSE, "swung", s.noise);
  const had = run.relics.length;
  const next = s.gives === null ? r : change(sim, r, d.stop, s.gives, { n: 0 });
  const got = s.gives?.k === "keepsake" && run.relics.length > had ? run.relics.at(-1) : undefined;
  if (s.stirs.length > s.wakes.length) emitMech(sim, COURSE, "stirred", s.stirs.length - s.wakes.length);
  const w = waiter(d);
  for (const _ of s.wakes) {
    emitMech(sim, COURSE, "woke", 1);
    if (w !== null) sendAhead(run, w.wait, w.grows, "next");
  }
  return { r: next, dug: [...d.dug, at], ...(got === undefined ? {} : { got }), on: false };
}
