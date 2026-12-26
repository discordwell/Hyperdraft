// The events (A4 r3, the author of act three, 2026-12-19; LN469, LN480): what stands at a map stop of the event kind
// (content/map.ts `bench`, core `StopDoes` event), played as the course's acts between fights. The chassis ends the day
// as the stop is entered; while the run stands there, the course lists the event's choices as acts the game gives
// (core `HubOffer.forced`), so the board waits on one, and then a "Go on" while what it did is read. The pool and every
// number are content/events.ts's.
//
// Which event stands at a stop is drawn as the run comes to it, from the act's events the run has not met and can do
// something at, by a hash of the act's map (as only-skating's gods draw theirs): a player's own seed would do, but the
// search's players weigh a choice on futures with other seeds (sim lookahead.ts), and the event in front of them must
// not change under them. A gamble falls by the run's seed, which those futures do change.

import type { Game, HubActs, HubAt, HubOffer, Json, MapState, RunState, Seed, Sim } from "../../../../packages/core/src/index.ts";
import { drawFrom, isOffered, rngKeys, rollBelow, seed, stopAt } from "../../../../packages/core/src/index.ts";
import type { Change, EventChoice, EventDef, Outcome } from "../../content/events.ts";
import { EVENTS, EVENT_BY_ID, betOf, givesOf, walksOn } from "../../content/events.ts";
import type { CourseRun, EventMet } from "../types.ts";
import { NIGHT_ACT, bunkApply, bunkMenu } from "./bunk.ts";
import { actMetal, change, getWord, keepsakesLeft, pickedOut, priceWord, worth } from "./changes.ts";
import { DIG_ON, digOnApply, digOnMenu } from "./digon.ts";
import type { Dig } from "./digsite.ts";
import { digApply, digAt, digMenu } from "./digsite.ts";
import { nightDug } from "./dug.ts";
import { forgeApply, forgeMenu, oreOf } from "./forge.ts";
import { standsAt } from "./hard-rooms.ts";
import { kindId } from "./kinds.ts";
import { roadLines } from "./road.ts";

/** The events the run has come to (`CourseRun.met`). */
export const metOf = (r: Json | null): readonly EventMet[] => (r as CourseRun | null)?.met ?? [];

/** The run state with the event at `stop` written as `m`, in place of what it held there. */
function withMet(r: Json | null, m: EventMet): CourseRun {
  const was = metOf(r).filter((x) => !(x.act === m.act && x.stop === m.stop));
  return { ...((r ?? {}) as object), ore: oreOf(r), met: [...was, m] };
}

/** The seed an act's events are drawn by: a hash of its map, every stop's place, kind and fight, as the run's seed laid them. */
function mapSeed(map: MapState): Seed {
  return hashOf(map, (s) => `${s.id}:${s.kind}:${s.case ?? ""};`);
}

function hashOf(map: MapState, say: (s: MapState["stops"][number]) => string): Seed {
  let h = 0x811c9dc5;
  for (const s of map.stops) {
    const text = say(s);
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  }
  return seed(h);
}

/**
 * The seed a site's face and gold are drawn by: a hash of its act's map as the map shows it, every stop's place, kind and
 * ways on, never its fight. A sample that a player looks ahead on has another run seed and other fights at the stops the
 * map does not name (packages/sim, honest-sample.ts), and must find the site as the page shows it (2026-12-22).
 */
function shownSeed(map: MapState): Seed {
  return hashOf(map, (s) => `${s.id}:${s.kind}:${s.to.join()};`);
}

/** Whether the run can pay a change of a choice's price in full; health is paid only while some is left after it. */
function canPay(game: Game, run: RunState, r: Json | null, c: Change): boolean {
  switch (c.k) {
    case "hp":
      return c.n >= 0 || run.hp > -c.n;
    case "gold":
      return c.n >= 0 || run.gold >= -c.n;
    case "ore":
      return c.n >= 0 || (oreOf(r)[actMetal(game, run)] ?? 0) >= -c.n;
    case "picked":
      return pickedOut(game, run) !== undefined;
    case "raise":
    case "card":
      return true;
    case "keepsake":
      return keepsakesLeft(game, run, c).length > 0;
  }
}

/** What a choice may give: every change of it, or of every way its gamble falls. */
const getsOf = (c: EventChoice): readonly Change[] => betOf(c)?.flatMap((o) => o.gets) ?? givesOf(c);

/**
 * Why the run cannot take a choice now, or null when it can: the first change of its price it cannot pay, else the first
 * of what it may give that cannot be had (`risked`: a gamble's way of falling, such as the health it may take). A4 r3
 * fixer (2026-12-19; LN443): the page said why from the price's words alone, so a gamble with no price that may take more
 * health than the run has stood greyed as "Nothing is left to find."
 */
export function shortfall(game: Game, run: RunState, r: Json | null, c: EventChoice): { readonly change: Change; readonly risked: boolean } | null {
  const paid = c.pays.find((x) => !canPay(game, run, r, x));
  if (paid !== undefined) return { change: paid, risked: false };
  const got = getsOf(c).find((x) => !canPay(game, run, r, x));
  return got === undefined ? null : { change: got, risked: betOf(c) !== null };
}

/** Whether the run can take a choice now: it pays all of its price, and all it may give can be had. */
export function canTake(game: Game, run: RunState, r: Json | null, c: EventChoice): boolean {
  return shortfall(game, run, r, c) === null && !getsOf(c).some((x) => x.k === "card" && !isOffered(game, kindId(x.kind)));
}

/** The act's events the run may meet next: not met before, and with a choice besides Walk on it can take now. */
function drawable(game: Game, run: RunState, r: Json | null): EventDef[] {
  const met = new Set(metOf(r).map((m) => m.event));
  return EVENTS.filter((e) => e.acts.includes(run.act as 1 | 2 | 3) && !met.has(e.id) && (e.dig !== undefined || e.choices.some((c) => !walksOn(c) && canTake(game, run, r, c))));
}

/** The event at the stop the run stands on, where it is one: its stop, the event, and what the run did there. */
export type EventHere = { readonly stop: string; readonly def: EventDef; readonly met: EventMet | null };

/** The event at the stop the run stands on, or null: none there, or the act's pool had nothing left for it. */
export function eventHere(game: Game, run: RunState, r: Json | null): EventHere | null {
  const map = run.map;
  const here = map === undefined ? null : stopAt(map);
  if (map === undefined || here === null || game.content.map?.kinds[here.kind]?.does.does !== "event") return null;
  const met = metOf(r).find((m) => m.act === run.act && m.stop === here.id) ?? null;
  if (met !== null) {
    const def = EVENT_BY_ID.get(met.event);
    return def === undefined ? null : { stop: here.id, def, met };
  }
  const pool = drawable(game, run, r);
  const def = drawFrom(mapSeed(map), rngKeys.event(run.act, here.id, "pick"), 0, pool, (e) => e.id);
  return def === undefined ? null : { stop: here.id, def, met: null };
}

/** The site at an event that is dug, as the run left it; null at one that is not, and at one a run saved before it was dug has chosen at. */
export function digOf(run: RunState, here: EventHere): Dig | null {
  const map = run.map;
  return here.def.dig === undefined || map === undefined || here.met?.choice !== undefined ? null : digAt(run, shownSeed(map), here.stop, here.def.dig, here.met?.dug ?? [], here.met?.drew);
}

// ---- words -----------------------------------------------------------------------------------------------------------

const joined = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "nothing") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** A choice's price as the page says it: "45 gold", or "nothing". */
export const priceWords = (game: Game, run: RunState, c: EventChoice): string => joined(c.pays.map((x) => priceWord(game, run, x)));

/** One way a gamble falls, as its odds and what it gives: "2 in 3: 35 gold". */
function outcomeWords(game: Game, run: RunState, o: Outcome, total: number, stop?: string): string {
  const g = gcd(o.weight, total);
  return `${o.weight / g} in ${total / g}: ${allWords(game, run, o.gets, stop)}`;
}
function allWords(game: Game, run: RunState, gets: readonly Change[], stop?: string): string {
  const k = { n: 0 };
  return joined(gets.map((x) => getWord(game, run, x, stop === undefined ? undefined : { stop, k })));
}
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * What a choice gives as the page says it: its changes ("a Cairn"), or a gamble's every way of falling with its odds
 * (LN480: a gamble draws from outcomes its words name): "2 in 3: 35 gold; 1 in 3: lose 6 health". `stop`: where the run
 * stands before it, for the metal of a card it gives.
 */
export function getsWords(game: Game, run: RunState, c: EventChoice, stop?: string): string {
  const bet = betOf(c);
  if (bet === null) return allWords(game, run, givesOf(c), stop);
  const total = bet.reduce((a, o) => a + o.weight, 0);
  return bet.map((o) => outcomeWords(game, run, o, total, stop)).join("; ");
}

// ---- the acts --------------------------------------------------------------------------------------------------------

/** An event's choice as the course's act: `event:<event>:<choice>`, its place in the event's list from 0. */
export const choicePayload = (def: EventDef, i: number): string => `event:${def.id}:${i}`;

/** The act that goes on once what a choice did has been read. */
export const GO_ON = "event:on";

/** A choice's worth: its price's and what it gives, a gamble's by its odds. */
function choiceWorth(run: RunState, c: EventChoice): number {
  const sum = (xs: readonly Change[]) => xs.reduce((a, x) => a + worth(run, x), 0);
  const bet = betOf(c);
  if (bet === null) return sum(c.pays) + sum(givesOf(c));
  const total = bet.reduce((a, o) => a + o.weight, 0);
  return sum(c.pays) + bet.reduce((a, o) => a + (o.weight / total) * sum(o.gets), 0);
}

/**
 * What the event offers on the board while the run stands at it: each choice the run can take, best first by `worth`,
 * Walk on always among them; once one is taken, Go on while what it did is read. Every one is given (`forced`): the
 * board waits on it. Nothing on another screen.
 */
export function eventMenu(game: Game, run: RunState, r: Json | null, at?: HubAt): HubOffer[] {
  if (at !== undefined && at.screen !== "board") return [];
  const here = eventHere(game, run, r);
  if (here === null) return [];
  const dig = digOf(run, here);
  if (dig !== null) return here.met?.on === true ? [] : digMenu(game, run, dig, here.def);
  if (here.met !== null) return here.met.on === true ? [] : [{ payload: GO_ON, name: "Go on", price: "nothing", forced: true }];
  return here.def.choices
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => canTake(game, run, r, c))
    .map(({ c, i }) => ({ c, i, w: walksOn(c) ? 0 : choiceWorth(run, c) }))
    .sort((a, b) => b.w - a.w || a.i - b.i)
    .map(({ c, i }): HubOffer => {
      const gives = getsWords(game, run, c, here.stop);
      return { payload: choicePayload(here.def, i), name: `${here.def.name}: ${c.label}`, price: priceWords(game, run, c), ...(walksOn(c) ? {} : { gives }), forced: true };
    });
}

/**
 * Whether an event's act is a gift with a catch (core `HubActs.trap`): a choice that costs health, or whose gamble may,
 * and that gives something or may. A price in gold, ore or a card of the deck is a trade, and Walk on gives nothing. A
 * swing at one that is dug is always such a gift: it is heard, and what hears it may wake.
 */
export function isTrap(payload: string): boolean {
  const dug = /^event:([a-z]+):b[0-9]+$/.exec(payload);
  if (dug !== null) return EVENT_BY_ID.get(dug[1]!)?.dig !== undefined;
  const m = /^event:([a-z]+):([0-9]+)$/.exec(payload);
  const c = m === null ? undefined : EVENT_BY_ID.get(m[1]!)?.choices[Number(m[2])];
  if (c === undefined) return false;
  const hurts = (x: Change): boolean => x.k === "hp" && x.n < 0;
  return [...c.pays, ...getsOf(c)].some(hurts) && getsOf(c).some((x) => !hurts(x));
}

/** Which way a gamble falls: by the run's seed, each way at its odds. */
function fall(run: RunState, stop: string, bet: readonly Outcome[]): number {
  const total = bet.reduce((a, o) => a + o.weight, 0);
  let roll = rollBelow(run.seed, rngKeys.event(run.act, stop, "bet"), 0, total);
  for (let i = 0; i < bet.length; i++) {
    roll -= bet[i]!.weight;
    if (roll < 0) return i;
  }
  return bet.length - 1;
}

/** Takes one of the event's acts: a choice (its price paid, then what it gives or how its gamble falls), or Go on. */
export function eventApply(sim: Sim, r: Json | null, payload: string): Json {
  const run = sim.state.run;
  const here = eventHere(sim.game, run, r);
  if (here === null) throw new Error(`no event stands here to take ${payload}`);
  const dig = digOf(run, here);
  if (dig !== null) {
    const done = here.met?.on === true ? null : digApply(sim, r, dig, here.def.id, payload);
    if (done === null) throw new Error(`the site here does not take ${payload} now`);
    const got = done.got ?? here.met?.got, drew = done.drew ?? here.met?.drew;
    return withMet(done.r, { act: run.act, stop: here.stop, event: here.def.id, dug: done.dug, ...(got === undefined ? {} : { got }), ...(drew === undefined ? {} : { drew }), ...(done.on ? { on: true as const } : {}) });
  }
  if (payload === GO_ON) {
    if (here.met === null || here.met.on === true) throw new Error("nothing has been chosen here to go on from");
    return withMet(r, { ...here.met, on: true });
  }
  const m = /^event:([a-z]+):([0-9]+)$/.exec(payload);
  const i = Number(m?.[2]);
  const c = here.def.choices[i];
  if (m === null || m[1] !== here.def.id || here.met !== null || c === undefined || !canTake(sim.game, run, r, c)) throw new Error(`the event here does not take ${payload} now`);
  const k = { n: 0 };
  let next: Json | null = r;
  for (const x of c.pays) next = change(sim, next, here.stop, x, k);
  const bet = betOf(c);
  const fell = bet === null ? null : fall(run, here.stop, bet);
  const gets = bet === null || fell === null ? givesOf(c) : bet[fell]!.gets;
  for (const x of gets) next = change(sim, next, here.stop, x, k);
  return withMet(next, { act: run.act, stop: here.stop, event: here.def.id, choice: i, ...(fell === null ? {} : { fell }), ...(walksOn(c) ? { on: true as const } : {}) });
}

/** What the choice taken at an event gave, its price aside: its own, or the gamble's way's; nothing before one is taken. */
export function gotAt(here: EventHere): readonly Change[] {
  const m = here.met;
  const c = m?.choice === undefined ? undefined : here.def.choices[m.choice];
  return c === undefined ? [] : (betOf(c)?.[m!.fell ?? 0]?.gets ?? givesOf(c));
}

/** What was said as a gamble taken at an event fell; null before one is taken, and for one whose page shows what it gave. */
export function saidAt(here: EventHere): string | null {
  const m = here.met;
  if (m === null || m.choice === undefined) return null;
  const c = here.def.choices[m.choice];
  return c === undefined ? null : (betOf(c)?.[m.fell ?? 0]?.says ?? null);
}

/**
 * The course's acts between fights: the event the run stands at, while it waits on a choice or a Go on, else Keld's
 * forge (forge.ts), so the forge is open again once the event is done; and before the forge's raises, the bunk's nights
 * while it waits on one (bunk.ts). After a fight won, dig on stands behind the raises (digon.ts).
 */
export const courseHub: HubActs = {
  menu: (game, run, r, at) => {
    const given = eventMenu(game, run, r, at);
    return given.length > 0 ? given : [...bunkMenu(game, run), ...forgeMenu(game, run, r), ...digOnMenu(game, run, r, at)];
  },
  apply: (sim, r, payload) => {
    if (payload.startsWith("event:")) return eventApply(sim, r, payload);
    if (payload === DIG_ON) return digOnApply(sim, r);
    const night = NIGHT_ACT.exec(payload);
    return night === null ? forgeApply(sim, r, payload) : nightDug(bunkApply(sim, r, payload), night[1] as "sit" | "burn");
  },
  trap: (_game, payload) => payload === DIG_ON || isTrap(payload),
  stands: (game, run, _r, stop) => standsAt(game, run, stop),
  owes: (game, run, r) => roadLines(game, run, ((here) => (here === null || here.met?.on === true ? null : digOf(run, here)))(eventHere(game, run, r))),
};
