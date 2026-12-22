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

import type { CardId, Game, HubActs, HubAt, HubOffer, Json, MapState, RelicId, RunState, Seed, Sim } from "../../../../packages/core/src/index.ts";
import { createCard, drawFrom, gainGold, gainPlace, giveRelic, healRun, isOffered, offerTier, relicPool, rngKeys, rollBelow, seed, stopAt } from "../../../../packages/core/src/index.ts";
import type { Change, EventChoice, EventDef, Outcome } from "../../content/events.ts";
import { EVENTS, EVENT_BY_ID, betOf, givesOf, walksOn } from "../../content/events.ts";
import type { CourseRun, EventMet } from "../types.ts";
import { NIGHT_ACT, bunkApply, bunkMenu } from "./bunk.ts";
import { DIG_ON, digOnApply, digOnMenu } from "./digon.ts";
import { forgeApply, forgeMenu, oreOf, withFree } from "./forge.ts";
import { kindId } from "./kinds.ts";
import { courseTuning } from "./tuning.ts";
import { numberWord, tierName } from "./words.ts";

/** The events the run has come to (`CourseRun.met`). */
export const metOf = (r: Json | null): readonly EventMet[] => (r as CourseRun | null)?.met ?? [];

/** The run state with the event at `stop` written as `m`, in place of what it held there. */
function withMet(r: Json | null, m: EventMet): CourseRun {
  const was = metOf(r).filter((x) => !(x.act === m.act && x.stop === m.stop));
  return { ...((r ?? {}) as object), ore: oreOf(r), met: [...was, m] };
}

/** The seed an act's events are drawn by: a hash of its map, every stop's place, kind and fight, as the run's seed laid them. */
function mapSeed(map: MapState): Seed {
  let h = 0x811c9dc5;
  for (const s of map.stops) {
    const text = `${s.id}:${s.kind}:${s.case ?? ""};`;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  }
  return seed(h);
}

/** The metal of the act's own seams: the ore an event pays or takes is of it. */
const actMetal = (game: Game, run: RunState): number => {
  const t = courseTuning(game);
  return t.seamMetal[Math.min(Math.max(run.act, 1), t.seamMetal.length) - 1]!;
};

/** The run's cards of a kind that an event may take, lowest tier first (an act-long card is not the deck's to give). */
const cardsOfKind = (run: RunState, card: CardId) =>
  Object.values(run.deck)
    .filter((c) => c.card === card && c.lifetime === "run")
    .sort((a, b) => a.tier - b.tier || a.uid - b.uid);

/** The keepsakes an event may give: common to rare, none the run holds. */
const keepsakesLeft = (game: Game, run: RunState): RelicId[] => relicPool(game, run, ["common", "uncommon", "rare"]);

/** Whether the run can pay a change of a choice's price in full; health is paid only while some is left after it. */
function canPay(game: Game, run: RunState, r: Json | null, c: Change): boolean {
  switch (c.k) {
    case "hp":
      return c.n >= 0 || run.hp > -c.n;
    case "gold":
      return c.n >= 0 || run.gold >= -c.n;
    case "ore":
      return c.n >= 0 || (oreOf(r)[actMetal(game, run)] ?? 0) >= -c.n;
    case "lose":
      return cardsOfKind(run, kindId(c.kind)).length > 0;
    case "raise":
    case "card":
      return true;
    case "keepsake":
      return keepsakesLeft(game, run).length > 0;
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
  return EVENTS.filter((e) => e.acts.includes(run.act as 1 | 2 | 3) && !met.has(e.id) && e.choices.some((c) => !walksOn(c) && canTake(game, run, r, c)));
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

// ---- words -----------------------------------------------------------------------------------------------------------

const article = (name: string): string => (/^[AEIOU]/.test(name) ? `an ${name}` : `a ${name}`);
const cardName = (game: Game, c: Extract<Change, { readonly k: "card" | "lose" }>): string => game.content.cards[kindId(c.kind)]?.name ?? c.kind;

/** One change as a choice's price says it: "6 health", "45 gold", "a Brace from your deck". */
function priceWord(game: Game, run: RunState, c: Change): string {
  switch (c.k) {
    case "hp":
      return `${Math.abs(c.n)} health`;
    case "gold":
      return `${Math.abs(c.n)} gold`;
    case "ore":
      return `${Math.abs(c.n)} ${tierName(actMetal(game, run))} ore`;
    case "lose":
      return `${article(cardName(game, c))} from your deck`;
    default:
      return getWord(game, run, c);
  }
}

/** One change as what a choice gives says it: "35 gold", "lose 6 health", "a Cairn", "a raise at the forge for nothing". */
function getWord(game: Game, run: RunState, c: Change): string {
  switch (c.k) {
    case "hp":
      return c.n < 0 ? `lose ${-c.n} health` : `${c.n} health back`;
    case "gold":
      return c.n < 0 ? `lose ${-c.n} gold` : `${c.n} gold`;
    case "ore":
      return `${c.n} ${tierName(actMetal(game, run))} ore`;
    case "raise":
      return c.n === 1 ? "a raise at the forge for nothing" : `${numberWord(c.n)} raises at the forge for nothing`;
    case "card":
      return article(cardName(game, c));
    case "lose":
      return `lose ${article(cardName(game, c))}`;
    case "keepsake":
      return "a keepsake";
  }
}

const joined = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "nothing") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** A choice's price as the page says it: "45 gold", or "nothing". */
export const priceWords = (game: Game, run: RunState, c: EventChoice): string => joined(c.pays.map((x) => priceWord(game, run, x)));

/** One way a gamble falls, as its odds and what it gives: "2 in 3: 35 gold". */
function outcomeWords(game: Game, run: RunState, o: Outcome, total: number): string {
  const g = gcd(o.weight, total);
  return `${o.weight / g} in ${total / g}: ${joined(o.gets.map((x) => getWord(game, run, x)))}`;
}
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * What a choice gives as the page says it: its changes ("a Cairn"), or a gamble's every way of falling with its odds
 * (LN480: a gamble draws from outcomes its words name): "2 in 3: 35 gold; 1 in 3: lose 6 health".
 */
export function getsWords(game: Game, run: RunState, c: EventChoice): string {
  const bet = betOf(c);
  if (bet === null) return joined(givesOf(c).map((x) => getWord(game, run, x)));
  const total = bet.reduce((a, o) => a + o.weight, 0);
  return bet.map((o) => outcomeWords(game, run, o, total)).join("; ");
}

// ---- the acts --------------------------------------------------------------------------------------------------------

/** An event's choice as the course's act: `event:<event>:<choice>`, its place in the event's list from 0. */
export const choicePayload = (def: EventDef, i: number): string => `event:${def.id}:${i}`;

/** The act that goes on once what a choice did has been read. */
export const GO_ON = "event:on";

/**
 * About what a change is worth to a run, in health, for the cheap player that takes the first act listed: the order of
 * the choices, best first. Draft weights (A6 tunes them): a keepsake 15, a raise 10, a card 8, a gold 1/5, an ore 2.5,
 * a health lost twice over once half is gone. The search's players weigh each choice on futures instead.
 */
function worth(run: RunState, c: Change): number {
  switch (c.k) {
    case "hp":
      return c.n < 0 ? c.n * (run.hp * 2 <= run.maxHp ? 2 : 1) : Math.min(c.n, run.maxHp - run.hp);
    case "gold":
      return c.n / 5;
    case "ore":
      return c.n * 2.5;
    case "raise":
      return c.n * 10;
    case "card":
      return 8;
    case "lose":
      return 0;
    case "keepsake":
      return 15;
  }
}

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
  if (here.met !== null) return here.met.on === true ? [] : [{ payload: GO_ON, name: "Go on", price: "nothing", forced: true }];
  return here.def.choices
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => canTake(game, run, r, c))
    .map(({ c, i }) => ({ c, i, w: walksOn(c) ? 0 : choiceWorth(run, c) }))
    .sort((a, b) => b.w - a.w || a.i - b.i)
    .map(({ c, i }): HubOffer => {
      const gives = getsWords(game, run, c);
      return { payload: choicePayload(here.def, i), name: `${here.def.name}: ${c.label}`, price: priceWords(game, run, c), ...(walksOn(c) ? {} : { gives }), forced: true };
    });
}

/**
 * Whether an event's act is a gift with a catch (core `HubActs.trap`): a choice that costs health, or whose gamble may,
 * and that gives something or may. A price in gold, ore or a card of the deck is a trade, and Walk on gives nothing.
 */
export function isTrap(payload: string): boolean {
  const m = /^event:([a-z]+):([0-9]+)$/.exec(payload);
  const c = m === null ? undefined : EVENT_BY_ID.get(m[1]!)?.choices[Number(m[2])];
  if (c === undefined) return false;
  const hurts = (x: Change): boolean => x.k === "hp" && x.n < 0;
  return [...c.pays, ...getsOf(c)].some(hurts) && getsOf(c).some((x) => !hurts(x));
}

/** Makes one change to the run; returns the course's run state as it then stands. `k` counts the cards made, for their rolls. */
function change(sim: Sim, r: Json | null, here: EventHere, c: Change, k: { n: number }): Json | null {
  const run = sim.state.run;
  const game = sim.game;
  switch (c.k) {
    case "hp": {
      if (c.n > 0) {
        healRun(sim, c.n);
        return r;
      }
      // An event never ends a run: what it takes leaves at least 1 health.
      const lost = Math.min(-c.n, run.hp - 1);
      if (lost <= 0) return r;
      run.hp -= lost;
      sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -lost, after: run.hp, cause: "damage" });
      return r;
    }
    case "gold":
      gainGold(sim, c.n < 0 ? -Math.min(-c.n, run.gold) : c.n);
      return r;
    case "ore": {
      const m = actMetal(game, run);
      const ore = oreOf(r);
      return { ...((r ?? {}) as object), ore: { ...ore, [m]: Math.max(0, (ore[m] ?? 0) + c.n) } } satisfies CourseRun;
    }
    case "raise":
      return withFree(r, c.n);
    case "card": {
      const id = kindId(c.kind);
      const def = game.content.cards[id];
      const rarity = def !== undefined && (def.rarity === "uncommon" || def.rarity === "rare") ? def.rarity : "common";
      const roll = () => rollBelow(run.seed, rngKeys.event(run.act, here.stop, "tier"), k.n++, 10000);
      const tier = offerTier(game, run, rarity, roll);
      const uid = createCard(run, id, tier, "run", gainPlace(sim.state));
      sim.log.emit({ e: "cardGained", card: uid, def: id, tier, lifetime: "run" });
      return r;
    }
    case "lose": {
      const card = cardsOfKind(run, kindId(c.kind))[0];
      if (card === undefined) throw new Error(`the deck holds no ${c.kind} to give`);
      delete run.deck[card.uid];
      sim.log.emit({ e: "cardRemoved", card: card.uid });
      return r;
    }
    case "keepsake": {
      const got = drawFrom(run.seed, rngKeys.event(run.act, here.stop, "keepsake"), 0, keepsakesLeft(game, run), (x) => x);
      if (got !== undefined) giveRelic(sim, got);
      return r;
    }
  }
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
  for (const x of c.pays) next = change(sim, next, here, x, k);
  const bet = betOf(c);
  const fell = bet === null ? null : fall(run, here.stop, bet);
  const gets = bet === null || fell === null ? givesOf(c) : bet[fell]!.gets;
  for (const x of gets) next = change(sim, next, here, x, k);
  return withMet(next, { act: run.act, stop: here.stop, event: here.def.id, choice: i, ...(fell === null ? {} : { fell }), ...(walksOn(c) ? { on: true as const } : {}) });
}

/** What was said as the choice taken at an event fell: its own words, or the gamble's way's; null before one is taken. */
export function saidAt(here: EventHere): string | null {
  const m = here.met;
  if (m === null || m.choice === undefined) return null;
  const c = here.def.choices[m.choice];
  if (c === undefined) return null;
  const bet = betOf(c);
  return bet === null ? (c.says ?? null) : (bet[m.fell ?? 0]?.says ?? null);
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
    return NIGHT_ACT.test(payload) ? bunkApply(sim, r, payload) : forgeApply(sim, r, payload);
  },
  trap: (_game, payload) => payload === DIG_ON || isTrap(payload),
};
