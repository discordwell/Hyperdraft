// The stops between the fights that ask something of her: an Unknown stop's happening, a Pick-up's riders, a Wreck, the Devil's
// offers. Each is a list of choices made of steps (steps.ts), and "Keep rolling" beside them, which does nothing.
//
// - `stopNow`: what the stop the train stands at asks now, every choice with what it asks and gives, and whether it can be
//   taken: the page's and the text game's one source. `roadOffers`: those that can, as the module lists them.
// - `takeAtStop` takes one by its payload: `road:<choice>`, `road:on`, or while the stop asks which one (ask.ts) `road:it/<card or
//   fitting>`, `road:enough` and `road:back`.
// - The stop's day ends once it is answered, or once the page its choice opened is done with, or the fight it started.

import type { Game, HubOffer, MapStop, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { NEVER_WORTH, eventAt } from "../../../../packages/core/src/index.ts";
import { EVENTS, isEvent } from "../../content/events/index.ts";
import { OFFERS } from "../../content/events/offers.ts";
import type { Choice } from "../../content/events/rows.ts";
import { WRECK } from "../../content/events/wreck.ts";
import type { RiderKey } from "../../content/riders.ts";
import { EZRA_PAYS, isRider } from "../../content/riders.ts";
import type { TrainRun } from "../types.ts";
import { ASK_ROWS } from "./ask.ts";
import type { Bill } from "./bills.ts";
import { rehang } from "./bills.ts";
import type { Standing } from "./chart.ts";
import { keepStanding, standsAt, stopKey } from "./chart.ts";
import { offersAt } from "./offers.ts";
import { leaveOthers, riderChoice, standing, stoodBefore } from "./riders.ts";
import type { At } from "./steps.ts";
import { asksWords, billOf, canTake, givesWords, shortWords, stepsWorth, takeSteps } from "./steps.ts";
import { earn, offRoad, onRoad, roadOf, trainRunOf } from "./state.ts";
import { boltedHolds, boltedOf } from "../train/bolted.ts";
import { trainTuning } from "../train/tuning.ts";
import { asSheComes } from "../train/runstate.ts";
import { AS_IT_IS, weighed } from "./worth.ts";

/** The payloads begin so. */
export const ROAD_ACT = "road:";
const ON = "on";

/** One choice as a page shows it. `asks`: "5 health", or "" for nothing. `can`: whether it can be taken now; one that can't has what it asks still said, and `short`, why not. `bill`: what the Devil would nail a bill of sale to; absent: nothing. */
export type Way = WayWords & { readonly payload: string; readonly worth: number };
/** The words of one, wherever they are read. */
export type WayWords = { readonly name: string; readonly asks: string; readonly gives: string; readonly can: boolean; readonly short?: string; readonly bill?: Bill };

/** What a stop still ahead would ask, for whoever is told what stands there: its choices, without the way past them. `pays`: the money Ezra pays there whatever she chooses; absent where he pays none. */
export type StopAhead = Pick<StopNow, "kind" | "key"> & { readonly ways: readonly WayWords[]; readonly pays?: number };

/** What the train stands at. `scenes`: the story's scenes said as it comes there (content/seams.ts `STOP_SCENES`), in order. */
export type StopNow = {
  readonly kind: "pickup" | "wreck" | "unknown" | "deal";
  /** The happening's scene in the story, or null for a Wreck, a Pick-up and an offer. */
  readonly key: string | null;
  readonly scenes: readonly string[];
  readonly ways: readonly Way[];
  /** Set while the stop asks which one: the ways are cards and fittings. */
  readonly asking: boolean;
};

/** The stop the train stands at, if it is one of these and has not been answered. */
function openStop(game: Game, run: RunState, r: TrainRun | null): MapStop | null {
  const stop = eventAt(game, run)?.stop ?? null;
  return stop === null || roadOf(r).answered === stopKey(run, stop) ? null : stop;
}

/** Whether the run has done this, for a choice's `was` and `not`. */
const did = (r: TrainRun | null, what: string): boolean => (what.startsWith("left/") ? (roadOf(r).left ?? []).includes(what.slice(5)) : (roadOf(r).met ?? []).includes(what));

/** The choices of a stop, before "Keep rolling". */
function choicesAt(game: Game, run: RunState, r: TrainRun, stop: MapStop): { readonly kind: StopNow["kind"]; readonly key: Standing | null; readonly choices: readonly Choice[] } {
  if (stop.kind === "pickup") return { kind: "pickup", key: null, choices: standing(run, r).map(riderChoice) };
  if (stop.kind === "find") return { kind: "wreck", key: null, choices: WRECK };
  const key = standsAt(run, r, stop);
  if (key === "deal") return { kind: "deal", key, choices: offersAt({ game, run, r, stop: stop.id }, run, stop).map((k) => ({ key: k, name: OFFERS[k].name, steps: OFFERS[k].steps })) };
  if (key === null || !isEvent(key)) return { kind: "unknown", key: null, choices: [] };
  const choices = EVENTS[key].choices.filter((c) => (c.was === undefined || did(r, c.was)) && (c.not === undefined || !did(r, c.not)));
  return { kind: "unknown", key, choices };
}

/** The story's scenes said as the train comes to a stop: an id with nothing said is not in content/seams.ts `STOP_SCENES`. A rider calls out once a run. */
function scenesAt(game: Game, run: RunState, r: TrainRun, stop: MapStop): string[] {
  const { kind, key, choices } = choicesAt(game, run, r, stop);
  if (kind === "pickup") return choices.flatMap((c) => (stoodBefore(r, c.key as RiderKey) ? [] : [`ride/${c.key}`]));
  if (kind === "deal") return ["deal/price"];
  return key === null ? [] : [key];
}

/** How a stop is left as it is. */
const LEAVE: Readonly<Record<StopNow["kind"], string>> = { pickup: "Keep rolling", wreck: "Keep rolling", unknown: "Keep rolling", deal: "\"No.\"" };

/** What the stop the train stands at asks now, or null where it stands at none, or has answered it. */
export function stopNow(game: Game, run: RunState): StopNow | null {
  const r = trainRunOf(run);
  if (r === null) return null;
  const stop = openStop(game, run, r);
  if (stop === null) return null;
  const { kind, key, choices } = choicesAt(game, run, r, stop);
  const scenes = scenesAt(game, run, r, stop);
  const base = { kind, key, scenes };
  const ask = roadOf(r).ask;
  if (ask !== undefined) {
    const row = ASK_ROWS[ask.of];
    const its = row.choices({ game, run, r, stop: stop.id, choice: ask.of }).map((c): Way => ({ payload: `${ROAD_ACT}it/${c.it}`, name: c.name, asks: c.price, gives: c.gives, can: true, worth: c.worth, ...(c.bill === undefined ? {} : { bill: c.bill }) }));
    const end: Way = { payload: ROAD_ACT + (ask.told === true ? "enough" : "back"), name: ask.told === true ? (row.enough ?? "That's enough") : "Go back", asks: "", gives: "", can: true, worth: ask.told === true ? AS_IT_IS : NEVER_WORTH };
    return { ...base, ways: [...its, end], asking: true };
  }
  const ways = choices.map((c): Way => {
    const at: At = { game, run, r, stop: stop.id, choice: c.key };
    const words = wayWords(at, c);
    return { payload: ROAD_ACT + c.key, ...words, worth: words.can ? stepsWorth(at, c.steps) : 0 };
  });
  return { ...base, ways: [...ways, { payload: ROAD_ACT + ON, name: LEAVE[kind], asks: "", gives: "", can: true, worth: AS_IT_IS }], asking: false };
}

/** A choice in words, as the run stands. */
function wayWords(at: At, c: Pick<Choice, "name" | "steps">): WayWords {
  const short = shortWords(at, c.steps);
  const bill = billOf(at, c.steps);
  return { name: c.name, asks: asksWords(at, c.steps), gives: givesWords(at, c.steps), can: canTake(at, c.steps), ...(short === null ? {} : { short }), ...(bill === null ? {} : { bill }) };
}

/** Whether the run sees what stands at a stop hidden from it: Ezra knows the works. */
export const seesUnknown = (game: Game, run: RunState, _r: TrainRun | null, stop: MapStop): boolean => stop.kind === "unknown" && boltedHolds(boltedOf(game, run), "knowsUnknown", 0) > 0;

/**
 * What each Unknown stop the run sees would ask if she stood there now, with all she has now but what the Hangman takes on the way there, by its stop: every choice in the very words
 * the stop's own page says it in. Null for a run that sees none of them, and none that is behind her.
 */
export function stopsAhead(game: Game, run: RunState): Readonly<Record<string, StopAhead>> | null {
  const was = trainRunOf(run);
  const map = run.map;
  if (was === null || map === undefined) return null;
  // What the stop she stands at is still asking is not asked at the next.
  const r = offRoad(was, "ask");
  const ahead = map.stops.filter((s) => seesUnknown(game, run, r, s) && s.id !== map.at && !map.taken.includes(s.id) && !map.passed.includes(s.id));
  if (ahead.length === 0) return null;
  return Object.fromEntries(
    ahead.map((stop): [string, StopAhead] => {
      const there: RunState = { ...run, day: stop.row + 1, map: { ...map, at: stop.id } };
      const then = asSheComes(game, run, r, stop.row);
      const { kind, key, choices } = choicesAt(game, there, then, stop);
      return [stop.id, { kind, key, ...(trainTuning(game).ridersCarriages ? {} : { pays: EZRA_PAYS }), ways: choices.map((c) => wayWords({ game, run: there, r: then, stop: stop.id, choice: c.key }, c)) }];
    }),
  );
}

/** The choices that can be taken, as the module lists them: each must be answered before the train rolls on. */
export const roadOffers = (game: Game, run: RunState): HubOffer[] =>
  (stopNow(game, run)?.ways ?? []).filter((w) => w.can).map((w) => ({ payload: w.payload, name: w.name, price: w.asks, ...(w.gives === "" ? {} : { gives: w.gives }), forced: true, ...weighed(w.worth) }));


/** The stop is answered: nothing more is listed here. */
const answered = (run: RunState, r: TrainRun, stop: MapStop, how: string | null): TrainRun =>
  onRoad(offRoad(r, "ask"), { answered: stopKey(run, stop), ...(how === null ? {} : { met: [...(roadOf(r).met ?? []), how] }) });

/** Takes a choice of the stop the train stands at. `scenes`: every scene the story has for a stop (content/seams.ts). */
export function takeAtStop(sim: Sim, was: TrainRun, payload: string, scenes: Readonly<Record<string, unknown>>): TrainRun {
  const { game, state } = sim;
  const { run } = state;
  const stop = openStop(game, run, was);
  const now = stopNow(game, run);
  const way = now?.ways.find((w) => w.payload === payload && w.can);
  if (stop === null || now === null || way === undefined) throw new Error(`no stop takes ${JSON.stringify(payload)} now`);
  const r = keepStanding(run, was, stop);
  const what = payload.slice(ROAD_ACT.length);
  const { ask } = roadOf(r);
  // Ezra knows the works, and what stands at an Unknown stop is good for something on top; with a carriage of his own it is
  // not. It comes last, so what was asked for all her money is what was said.
  const ezra = (x: TrainRun): TrainRun => (!trainTuning(game).ridersCarriages && now.kind !== "pickup" && now.kind !== "wreck" && boltedHolds(boltedOf(game, run), "knowsUnknown", 0) > 0 ? earn(sim, x, EZRA_PAYS) : x);
  const over = (x: TrainRun, how: string): TrainRun =>
    ezra(answered(run, now.kind === "deal" ? onRoad(x, { deals: (roadOf(x).deals ?? 0) + 1 }) : x, stop, now.key === null ? null : `${now.key}/${how}`));
  if (ask !== undefined) {
    if (what === "back") return offRoad(r, "ask");
    if (what === "enough") return over(r, ask.of);
    const row = ASK_ROWS[ask.of];
    const next = rehang(game, run, row.does(sim, r, what.slice(3)));
    const left = ask.left === undefined ? undefined : ask.left - 1;
    const more = row.enough !== undefined && left !== 0 && row.choices({ game, run, r: next, stop: stop.id, choice: ask.of }).length > 0;
    if (more) return onRoad(next, { ask: { of: ask.of, ...(left === undefined ? {} : { left }), told: true } });
    return over(next, ask.of);
  }
  if (what === ON) return over(now.kind === "pickup" ? leaveOthers(run, r, null) : r, ON);
  const { choices } = choicesAt(game, run, r, stop);
  const c = choices.find((x) => x.key === what)!;
  // One that asks which card is not answered yet: it may be gone back on.
  if (c.steps.some((s) => s.do === "ask")) return takeSteps(sim, r, c.steps, { stop: stop.id, choice: c.key });
  const rider = now.kind === "pickup" && isRider(what) ? what : null;
  const before = now.kind === "pickup" ? leaveOthers(run, r, rider) : r;
  // A choice goes straight on to what it gives, but for the one that is told something: that shows next (core: until the player's next act).
  const told = `${now.key}/${what}`;
  if (run.map !== undefined && Object.hasOwn(scenes, told)) run.map = { ...run.map, scenes: [told] };
  return rehang(game, run, over(takeSteps(sim, before, c.steps, { stop: stop.id, choice: c.key }), what));
}
