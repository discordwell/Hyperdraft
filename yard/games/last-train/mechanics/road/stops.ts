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
import { isRider } from "../../content/riders.ts";
import type { TrainRun } from "../types.ts";
import { ASK_ROWS } from "./ask.ts";
import type { Bill } from "./bills.ts";
import { rehang } from "./bills.ts";
import type { Standing } from "./chart.ts";
import { standsAt } from "./chart.ts";
import { offersAt } from "./offers.ts";
import { leaveOthers, riderChoice, standing, stoodBefore } from "./riders.ts";
import type { At } from "./steps.ts";
import { asksWords, billOf, canTake, givesWords, stepsWorth, takeSteps } from "./steps.ts";
import { earn, offRoad, onRoad, roadOf, trainRunOf } from "./state.ts";
import { boltedHolds, boltedOf } from "../train/bolted.ts";

/** The payloads begin so. */
export const ROAD_ACT = "road:";
const ON = "on";
/** What Ezra's knowing the works is worth at each Unknown stop. */
export const EZRA_PAYS = 15;

/** One choice as a page shows it. `asks`: "5 health", or "" for nothing. `can`: whether it can be taken now; one that can't has what it asks still said. `bill`: what the Devil would nail a bill of sale to; absent: nothing. */
export type Way = { readonly payload: string; readonly name: string; readonly asks: string; readonly gives: string; readonly can: boolean; readonly worth: number; readonly bill?: Bill };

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
const stopKey = (run: RunState, stop: MapStop): string => `${run.act}:${stop.id}`;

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

/** The story's scenes said as the train comes to a stop. */
function scenesAt(game: Game, run: RunState, r: TrainRun, stop: MapStop): string[] {
  const { kind, key, choices } = choicesAt(game, run, r, stop);
  if (kind === "wreck") return [`wreck-${run.act}`];
  if (kind === "pickup") return choices.map((c) => (stoodBefore(r, c.key as RiderKey) ? `ride/${c.key}/again` : `ride/${c.key}`));
  if (kind === "deal") return [`deal-${run.act}`, ...choices.map((c) => `deal/${c.key}`), "deal/price"];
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
    const end: Way = { payload: ROAD_ACT + (ask.told === true ? "enough" : "back"), name: ask.told === true ? (row.enough ?? "That's enough") : "Go back", asks: "", gives: "", can: true, worth: ask.told === true ? 0 : NEVER_WORTH };
    return { ...base, ways: [...its, end], asking: true };
  }
  const ways = choices.map((c): Way => {
    const at: At = { game, run, r, stop: stop.id, choice: c.key };
    const can = canTake(at, c.steps);
    const bill = billOf(at, c.steps);
    return { payload: ROAD_ACT + c.key, name: c.name, asks: asksWords(at, c.steps), gives: givesWords(at, c.steps), can, worth: can ? stepsWorth(at, c.steps) : 0, ...(bill === null ? {} : { bill }) };
  });
  return { ...base, ways: [...ways, { payload: ROAD_ACT + ON, name: LEAVE[kind], asks: "", gives: "", can: true, worth: 0 }], asking: false };
}

/** The choices that can be taken, as the module lists them: each must be answered before the train rolls on. */
export const roadOffers = (game: Game, run: RunState): HubOffer[] =>
  (stopNow(game, run)?.ways ?? []).filter((w) => w.can).map((w) => ({ payload: w.payload, name: w.name, price: w.asks, ...(w.gives === "" ? {} : { gives: w.gives }), forced: true, worth: w.worth }));

/** What was said as the train came there is behind it; what a choice is answered with shows next (core: until the player's next act). */
function say(run: RunState, scenes: readonly string[]): void {
  if (run.map !== undefined) run.map = { ...run.map, scenes };
}

/** The stop is answered: nothing more is listed here. */
const answered = (run: RunState, r: TrainRun, stop: MapStop, how: string | null): TrainRun =>
  onRoad(offRoad(r, "ask"), { answered: stopKey(run, stop), ...(how === null ? {} : { met: [...(roadOf(r).met ?? []), how] }) });

/** Takes a choice of the stop the train stands at. `scenes`: every scene the story has for a stop (content/seams.ts). */
export function takeAtStop(sim: Sim, r: TrainRun, payload: string, scenes: Readonly<Record<string, unknown>>): TrainRun {
  const { game, state } = sim;
  const { run } = state;
  const stop = openStop(game, run, r);
  const now = stopNow(game, run);
  const way = now?.ways.find((w) => w.payload === payload && w.can);
  if (stop === null || now === null || way === undefined) throw new Error(`no stop takes ${JSON.stringify(payload)} now`);
  const what = payload.slice(ROAD_ACT.length);
  const says = (...ids: readonly string[]): void => say(run, ids.filter((id) => Object.hasOwn(scenes, id)).slice(0, 1));
  const { ask } = roadOf(r);
  // Ezra knows the works, and what stands at an Unknown stop is good for something on top. It comes last, so what was asked
  // for all her money is what was said.
  const ezra = (x: TrainRun): TrainRun => (now.kind !== "pickup" && now.kind !== "wreck" && boltedHolds(boltedOf(game, run), "knowsUnknown", 0) > 0 ? earn(sim, x, EZRA_PAYS) : x);
  const over = (x: TrainRun, how: string): TrainRun =>
    ezra(answered(run, now.kind === "deal" ? onRoad(x, { deals: (roadOf(x).deals ?? 0) + 1 }) : x, stop, now.key === null ? null : `${now.key}/${how}`));
  if (ask !== undefined) {
    if (what === "back") return offRoad(r, "ask");
    if (what === "enough") {
      says(`${now.key}/${ask.of}`, `${now.key}/out`);
      return over(r, ask.of);
    }
    const row = ASK_ROWS[ask.of];
    const next = rehang(game, run, row.does(sim, r, what.slice(3)));
    const left = ask.left === undefined ? undefined : ask.left - 1;
    const more = row.enough !== undefined && left !== 0 && row.choices({ game, run, r: next, stop: stop.id, choice: ask.of }).length > 0;
    if (more) return onRoad(next, { ask: { of: ask.of, ...(left === undefined ? {} : { left }), told: true } });
    says(...(now.kind === "deal" ? ["deal/taken"] : [`${now.key}/${ask.of}`, `${now.key}/out`]));
    return over(next, ask.of);
  }
  if (what === ON) {
    says(`${now.key}/out`);
    return over(now.kind === "pickup" ? leaveOthers(run, r, null) : r, ON);
  }
  const { choices } = choicesAt(game, run, r, stop);
  const c = choices.find((x) => x.key === what)!;
  // One that asks which card is not answered yet: it may be gone back on.
  if (c.steps.some((s) => s.do === "ask")) return takeSteps(sim, r, c.steps, { stop: stop.id, choice: c.key });
  const rider = now.kind === "pickup" && isRider(what) ? what : null;
  const before = now.kind === "pickup" ? leaveOthers(run, r, rider) : r;
  says(...(rider !== null ? [`ride/${rider}/aboard`] : now.kind === "deal" ? ["deal/taken"] : c.steps.some((s) => s.do === "fight") ? [] : [`${now.key}/${c.says ?? what}`, `${now.key}/out`]));
  return rehang(game, run, over(takeSteps(sim, before, c.steps, { stop: stop.id, choice: c.key }), what));
}
