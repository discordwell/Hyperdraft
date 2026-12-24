// An event that is dug (2026-12-22; content/digs.ts): the face at the stop, what a swing at a block does, what woke, what
// the way out costs, and what each is worth. events.ts lists its acts and keeps which blocks she broke (`EventMet.dug`).
//
// Every swing is a noise on the act's count, the one the fights add to (noise/act.ts `hearInAct`). What a sleeper that
// goes ahead does in the next room is the noise's too (`sendAhead`). Nothing here has a rule of its own for either.
//
// What is known. Every block shows what kind of thing it holds, from the start, and who sleeps where. Not known are how
// much gold lies in a block no open space touches yet, though its range is (`Shown`), and who drew an arrow, though the
// odds and both ways of it are (arrow.ts). The face is drawn by the act's map, as the event itself is, and what is not
// known by the run's seed, which a search's futures change.

import type { Game, HubOffer, Json, RunState, Seed, Sim } from "../../../../packages/core/src/index.ts";
import { drawFrom, emitMech, rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { Change } from "../../content/events.ts";
import type { DigDef, DigKey, Find } from "../../content/digs.ts";
import { DIGS, SWING_NOISE } from "../../content/digs.ts";
import { foeId } from "../../content/foes.ts";
import type { ArrivalView } from "../noise/index.ts";
import { actNoisePrice, arrivalPrice, hearInAct } from "../noise/act.ts";
import { oneMore, sendAhead } from "../noise/index.ts";
import type { Drew, Wait } from "../types.ts";
import { COURSE } from "../types.ts";
import { arrowIs, arrowWorths, hidesMark } from "./arrow.ts";
import { change, getWord, keepsakesLeft, lossOf, worth } from "./changes.ts";

// ---- the face ----------------------------------------------------------------------------------------------------------

/** What stands at a block of the face. */
export type Kind = "open" | "solid" | "stone" | "loose" | "gold" | "find" | "sleeper" | "mark" | "arrow" | "past";
const LETTERS: Readonly<Record<string, Kind>> = { _: "open", "#": "solid", ".": "stone", ",": "loose", g: "gold", S: "sleeper", "?": "mark", ">": "arrow", D: "past" };

/** Something asleep: its block, the blocks whose breaking it hears, and how many of them wake it. */
export type Sleeper = { readonly at: number; readonly hears: readonly number[]; readonly wakes: number };

/** A face read off its drawing: its size in blocks, what stands at each (row by row from the top left), its own finds, and its sleepers. */
export type Site = { readonly w: number; readonly h: number; readonly kinds: readonly Kind[]; readonly finds: ReadonlyMap<number, Find>; readonly sleepers: readonly Sleeper[] };

/** The blocks that share a side with one. */
export function beside(site: Pick<Site, "w" | "h">, at: number): number[] {
  const x = at % site.w, y = Math.floor(at / site.w);
  return [...(y > 0 ? [at - site.w] : []), ...(x > 0 ? [at - 1] : []), ...(x < site.w - 1 ? [at + 1] : []), ...(y < site.h - 1 ? [at + site.w] : [])];
}

/** A swing breaks it, once open space touches it. What lies past an arrow is only there to dig where it is a den. */
const digs = (k: Kind): boolean => k !== "open" && k !== "solid" && k !== "sleeper" && k !== "past";

export function siteOf(def: Pick<DigDef, "hears" | "wakes" | "finds" | "arrow">, face: readonly string[]): Site {
  const w = face[0]?.length ?? 0, h = face.length;
  const letters = face.flatMap((row) => [...row]);
  if (face.some((row) => row.length !== w)) throw new Error(`content/digs.ts: a face's rows are not all ${w} long`);
  const kinds = letters.map((c): Kind => {
    const k = def.finds[c] === undefined ? LETTERS[c] : "find";
    if (k === undefined) throw new Error(`content/digs.ts: no block is drawn "${c}"`);
    return k;
  });
  const finds = new Map(letters.flatMap((c, at): [number, Find][] => (def.finds[c] !== undefined ? [[at, def.finds[c]]] : kinds[at] === "past" && def.arrow !== undefined ? [[at, def.arrow.hoard]] : [])));
  const all = kinds.map((_, at) => at);
  const hears = (at: number): number[] =>
    def.hears === "touching" ? beside({ w, h }, at).filter((x) => digs(kinds[x]!))
    : def.hears === "below" ? all.filter((x) => digs(kinds[x]!) && Math.floor(x / w) > Math.floor(at / w))
    : all.filter((x) => digs(kinds[x]!));
  return { w, h, kinds, finds, sleepers: all.filter((at) => kinds[at] === "sleeper").map((at, i) => ({ at, hears: hears(at), wakes: def.wakes + (def.hears === "turns" ? i : 0) })) };
}

/** The site at a stop: its face, the seed its face and gold are drawn by, the blocks broken so far, in order, and who drew its arrow once she knows. */
export type Dig = { readonly key: DigKey; readonly def: DigDef; readonly site: Site; readonly drawn: Seed; readonly stop: string; readonly dug: readonly number[]; readonly drew?: Drew };

export function digAt(run: Pick<RunState, "act">, drawn: Seed, stop: string, key: DigKey, dug: readonly number[], drew?: Drew): Dig {
  const def: DigDef = DIGS[key];
  const face = drawFrom(drawn, rngKeys.event(run.act, stop, "face"), 0, def.faces, (f) => f.join("/"))!;
  return { key, def, site: siteOf(def, face), drawn, stop, dug, ...(drew === undefined ? {} : { drew }) };
}

/** Open space: what stood open, a block broken, a loose stone come down, and the hollow left by one that woke and went on ahead. */
export const openAt = (d: Dig, at: number, dug: readonly number[]): boolean =>
  d.site.kinds[at] === "open" || dug.includes(at) || (d.site.kinds[at] === "loose" && openAt(d, at + d.site.w, dug)) || (d.def.woken.k === "waits" && d.site.sleepers.some((s) => s.at === at && eyes(s, dug) >= s.wakes));

/** The blocks a swing reaches: each that touches open space. */
export const reach = (d: Dig, dug: readonly number[] = d.dug): number[] =>
  d.site.kinds.flatMap((k, at) => ((digs(k) || (k === "past" && d.drew?.is === "den")) && !openAt(d, at, dug) && beside(d.site, at).some((x) => openAt(d, x, dug)) ? [at] : []));

/** How far a sleeper is from waking: the swings he heard, up to those that wake him. */
export const eyes = (s: Sleeper, dug: readonly number[]): number => Math.min(s.wakes, s.hears.filter((x) => dug.includes(x)).length);

/** One of his eyes is open: he has heard half of what wakes him. */
export const stirs = (s: Sleeper, dug: readonly number[]): boolean => eyes(s, dug) * 2 >= s.wakes;

/** The sleepers awake, by their place in `Site.sleepers`. */
export const awake = (d: Dig, dug: readonly number[] = d.dug): number[] => d.site.sleepers.flatMap((s, i) => (eyes(s, dug) >= s.wakes ? [i] : []));

/** What the way out costs now: its noise, and the health what woke takes on the way. */
export function wayOut(run: Pick<RunState, "act">, d: Dig, dug: readonly number[] = d.dug): { readonly noise: number; readonly hp: number } {
  const { woken } = d.def;
  return { noise: d.def.climb ? dug.length * SWING_NOISE : 0, hp: woken.k === "bites" ? awake(d, dug).length * woken.hp[run.act - 1]! : 0 };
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
  const kind = d.site.kinds[at];
  if (kind === "gold" && d.def.gold !== undefined) {
    const [from, to] = d.def.gold(deepAt(d.site, at), run.act);
    return { k: "gold", n: from + rollBelow(d.drawn, rngKeys.event(run.act, d.stop, "gold"), at, to - from + 1) };
  }
  if (kind === "arrow") return arrowIs(run, d) === "true" ? d.def.arrow!.gives : null;
  const gives = d.site.finds.get(at)?.gives ?? null;
  return gives?.k === "keepsake" && keepsakesLeft(game, run, gives).length === 0 ? { k: "gold", n: EMPTY_CHEST } : gives;
}

/** What she can tell of a block: all of it once open space touches it, before that how much gold it may hold; of an arrow nothing till she knows who drew it. */
export function shows(game: Game, run: RunState, d: Dig, at: number): Shown {
  const kind = d.site.kinds[at];
  if ((kind === "arrow" && d.drew === undefined) || (kind === "past" && d.drew?.is !== "den")) return null;
  if (kind !== "gold" || d.def.gold === undefined || beside(d.site, at).some((x) => openAt(d, x, d.dug))) return holds(game, run, d, at);
  const [from, to] = d.def.gold(deepAt(d.site, at), run.act);
  return { k: "between", from, to };
}

/**
 * What a swing at a block does: what it gives, its noise, whose eyes it opens and who wakes of them, the loose stones it
 * brings down, the health it takes at once, and whether it opens a den.
 */
export type Swing = { readonly gives: Change | null; readonly noise: number; readonly stirs: readonly number[]; readonly wakes: readonly number[]; readonly falls: readonly number[]; readonly hp: number; readonly den: boolean };

export function swingAt(game: Game, run: RunState, d: Dig, at: number): Swing {
  const dug = [...d.dug, at];
  const was = awake(d), wakes = awake(d, dug).filter((i) => !was.includes(i));
  const falls = d.site.kinds.flatMap((k, x) => (k === "loose" && x !== at && openAt(d, x, dug) && !openAt(d, x, d.dug) ? [x] : []));
  const den = d.site.kinds[at] === "arrow" && arrowIs(run, d) === "den";
  return {
    gives: holds(game, run, d, at),
    noise: SWING_NOISE,
    stirs: d.site.sleepers.flatMap((s, i) => (stirs(s, dug) && !stirs(s, d.dug) && !wakes.includes(i) ? [i] : [])),
    wakes,
    falls,
    hp: lossOf(run, falls.length * (d.def.falls ?? 0) + (den ? d.def.arrow!.bites : 0)),
    den,
  };
}

/** The two things a swing at an arrow may do while nobody knows who drew it, each as likely; null for any other swing. */
export function eitherWay(game: Game, run: RunState, d: Dig, at: number): { readonly true: Swing; readonly den: Swing } | null {
  if (d.site.kinds[at] !== "arrow" || d.drew !== undefined) return null;
  const as = (is: Drew["is"]): Swing => swingAt(game, run, { ...d, drew: { is, at } }, at);
  return { true: as("true"), den: as("den") };
}

/** Who goes to the next room for each one that wakes here, where what wakes goes on ahead, and how much heavier each after the first makes him. */
export const waiter = (d: Dig): { readonly wait: Wait; readonly grows: number } | null => (d.def.woken.k === "waits" ? { wait: { kind: foeId(d.def.woken.foe), level: d.def.woken.level }, grows: d.def.woken.grows } : null);

/** Who would stand in the next room once one more wakes here, or null where what wakes stays. */
export function nextRoom(game: Game, run: RunState, d: Dig): ArrivalView | null {
  const w = waiter(d);
  return w === null ? null : oneMore(game, run, w.wait, w.grows, "next").who;
}

// ---- worth -------------------------------------------------------------------------------------------------------------

/** The deepest the plan looks, in swings, and how many ways it keeps at each. */
const PLAN = { swings: 9, ways: 24 } as const;

/** What the site's noise and what wakes there cost the run: a noise, and those who wait in the next fight once so many have woken. */
type Prices = { readonly noise: number; readonly waits: (woke: number) => number };
function pricesOf(game: Game, run: RunState, d: Dig): Prices {
  const w = waiter(d);
  return { noise: actNoisePrice(game, run), waits: (woke) => (w === null || woke === 0 ? 0 : arrivalPrice(game, run, w.wait.kind, w.wait.level + (woke - 1) * w.grows)) };
}

/**
 * What each block's find is worth to the run, worked out once a block however many ways of digging come to it: what a
 * block shows hangs on the swings taken, not on those a plan would take.
 */
function findWorths(game: Game, run: RunState, d: Dig): (at: number) => number {
  const known = new Map<number, number>();
  const of = (x: Shown): number => (x === null ? 0 : x.k === "between" ? worth(run, { k: "gold", n: (x.from + x.to) / 2 }) : worth(run, x));
  return (at) => {
    let v = known.get(at);
    if (v === undefined) known.set(at, (v = of(shows(game, run, d, at))));
    return v;
  };
}

/**
 * What the site is worth to the run with these blocks broken, in the health the events' choices are weighed in
 * (changes.ts `worth`): what they gave, less the noise at the noise's own price, less what woke at the price of any
 * arrival, less the stones that fell and the way out. It reads only what the page shows: gold no open space touches
 * counts at its middle.
 */
function standing(run: RunState, d: Dig, dug: readonly number[], price: Prices, holding: (at: number) => number): number {
  const out = wayOut(run, d, dug);
  const got = dug.reduce((sum, at) => (d.dug.includes(at) ? sum : sum + holding(at)), 0);
  const fell = d.site.kinds.filter((k, at) => k === "loose" && !dug.includes(at) && openAt(d, at, dug)).length;
  return got + worth(run, { k: "hp", n: -out.hp - fell * (d.def.falls ?? 0) }) - price.noise * (dug.length * SWING_NOISE + out.noise) - price.waits(awake(d, dug).length);
}

/**
 * The worth of a swing at each block she can reach: the best she could make of the site by starting with it, against
 * walking on now. A block of plain stone on the way to the heart is worth what the way is.
 */
export function swingWorths(game: Game, run: RunState, d: Dig): ReadonlyMap<number, number> {
  const price = pricesOf(game, run, d);
  if (d.def.arrow !== undefined) return arrowWorths(run, d, d.def.arrow, reach(d), { noise: price.noise * SWING_NOISE, waits: price.waits(1) });
  const holding = findWorths(game, run, d);
  const now = standing(run, d, d.dug, price, holding);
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
        const v = standing(run, d, dug, price, holding);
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

/** What a swing costs, in words: its noise, what it stirs or wakes, and what it takes at once. */
export function swingPrice(game: Game, run: RunState, d: Dig, at: number): string {
  const maybe = eitherWay(game, run, d, at);
  if (maybe !== null) return and([noiseWords(maybe.den.noise), `1 in 2 a den: ${maybe.den.hp} health, and what lives in it wakes`]);
  const s = swingAt(game, run, d, at);
  return and([
    noiseWords(s.noise),
    ...(s.stirs.length > 0 ? [s.stirs.length === 1 ? "a sleeper opens an eye" : `${s.stirs.length} sleepers open an eye`] : []),
    ...(s.wakes.length > 0 ? [`${s.wakes.length === 1 ? "one wakes" : `${s.wakes.length} wake`}`] : []),
    ...(s.den ? [`a den: ${s.hp} health, and what lives in it wakes`] : s.hp > 0 ? [`${s.hp} health`] : []),
  ]);
}

/** What a swing gives, in words. */
function swingGives(game: Game, run: RunState, d: Dig, at: number): string {
  const maybe = eitherWay(game, run, d, at);
  if (maybe !== null) return maybe.true.gives === null ? "nothing" : `1 in 2: ${getWord(game, run, maybe.true.gives, { stop: d.stop, k: { n: 0 } })}`;
  const kind = d.site.kinds[at];
  if (kind === "mark" && d.drew === undefined) return "a look for a mark";
  const gives = holds(game, run, d, at);
  return gives === null ? "nothing" : getWord(game, run, gives, { stop: d.stop, k: { n: 0 } });
}

/** What walking on costs now, in words: "nothing", or the climb. */
export function outPrice(run: RunState, d: Dig): string {
  const { noise } = wayOut(run, d), hp = lossOf(run, wayOut(run, d).hp);
  return noise === 0 && hp === 0 ? "nothing" : and([noiseWords(noise), ...(hp > 0 ? [`${hp} health`] : [])]);
}

/** The site's acts: a swing at each block she can reach, best first, and walking on, always the first or the second. */
export function digMenu(game: Game, run: RunState, d: Dig, event: { readonly id: string; readonly name: string }): HubOffer[] {
  const worths = swingWorths(game, run, d);
  const swings = [...worths].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const offers = swings.map(([at]): HubOffer => {
    return { payload: swingPayload(event.id, at), name: `${event.name}: dig ${blockWords(d.site, at)}`, price: swingPrice(game, run, d, at), gives: swingGives(game, run, d, at), forced: true };
  });
  const out: HubOffer = { payload: outPayload(event.id), name: `${event.name}: ${d.def.climb && d.dug.length > 0 ? "Climb out" : "Walk on"}`, price: outPrice(run, d), forced: true };
  const lead = (swings[0]?.[1] ?? 0) > 0 ? 1 : 0;
  return [...offers.slice(0, lead), out, ...offers.slice(lead)];
}

/** What an act at a site leaves: the course's run state, the blocks broken, the keepsake it gave, who drew its arrow once she knows, and whether she has gone on. */
export type DigDone = { readonly r: Json | null; readonly dug: readonly number[]; readonly got?: string; readonly drew?: Drew; readonly on: boolean };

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
  if (s.falls.length > 0) emitMech(sim, COURSE, "fell", s.falls.length);
  const after = s.hp > 0 ? change(sim, next, d.stop, { k: "hp", n: -s.hp }, { n: 0 }) : next;
  if (s.stirs.length > 0) emitMech(sim, COURSE, "stirred", s.stirs.length);
  const w = waiter(d);
  for (let n = s.wakes.length + (s.den ? 1 : 0); n > 0; n--) {
    emitMech(sim, COURSE, "woke", 1);
    if (w !== null) sendAhead(run, w.wait, w.grows, "next");
  }
  const kind = d.site.kinds[at];
  const drew = d.drew ?? (kind === "arrow" || (kind === "mark" && hidesMark(run, d, at)) ? { is: arrowIs(run, d), at } : undefined);
  return { r: after, dug: [...d.dug, at], ...(got === undefined ? {} : { got }), ...(drew === undefined ? {} : { drew }), on: false };
}
