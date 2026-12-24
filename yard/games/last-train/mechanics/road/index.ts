// The road: everything a run does between its fights, as the train module's acts there (core `HubActs`), its run state settled
// after each step, and what a fight and the road give each other. Its parts: stops.ts (what a stop asks), steps.ts (what a
// choice does), ask.ts (which card), riders.ts, offers.ts and bills.ts (the Devil's), chart.ts (the act's chart), shop.ts,
// terms.ts (what is owed), worth.ts (what it is worth) and fights.ts. The happenings are data (content/events/).

import type { Game, HubActs, MapStop, RunState, RunStep, Sim } from "../../../../packages/core/src/index.ts";
import { fight } from "../../content/keys.ts";
import type { CastFight } from "../../content/events/cast.ts";
import { CAST_FIGHTS } from "../../content/events/cast.ts";
import { EVENTS } from "../../content/events/index.ts";
import { STOP_SCENES } from "../../content/seams.ts";
import { story } from "../../bible/story.ts";
import type { TrainRun } from "../types.ts";
import { boltedHolds, boltedOf, inForce } from "../train/bolted.ts";
import { handOver } from "./handed.ts";
import { countParts, fullWords, trainCount } from "../train/carriages.ts";
import { restedOn, runNumber } from "../train/family/road.ts";
import { berthsHeld, trainHub, trainRunInit } from "../train/runstate.ts";
import { billWords, collect, rehang } from "./bills.ts";
import { atLastRow, dealt, standBeforeTown, standsAt, turnHard } from "./chart.ts";
import { isSale, sellCard, shopOffers } from "./shop.ts";
import { ROAD_ACT, roadOffers, stopNow, takeAtStop } from "./stops.ts";
import { money, offRoad, onRoad, roadOf, trainRunOf } from "./state.ts";
import { allOwed, inAct } from "./terms.ts";

export { fightCloses, fightStarts } from "./fights.ts";
export { stopNow } from "./stops.ts";
export type { StopNow, Way } from "./stops.ts";
export { tabTakes } from "./state.ts";

const titleOf = (key: string): string | undefined => story.scenes.find((s) => s.key === key)?.title;

/** Whether the run sees what stands at a stop hidden from it: Ezra knows the works. */
export const seesUnknown = (game: Game, run: RunState, _r: TrainRun | null, stop: MapStop): boolean => stop.kind === "unknown" && boltedHolds(boltedOf(game, run), "knowsUnknown", 0) > 0;

/** What the run owes and is owed, each in a sentence, as the chart says it. */
export function owes(game: Game, run: RunState, r: TrainRun | null): string[] {
  const { bills = [], tab = 0, late } = roadOf(r);
  return [
    // Regression (a player's run, 2026-12-23): four carriages stood where five had, and nothing said so or that it comes back.
    ...(r?.backCar === "taken" ? ["The Hangman took your back carriage. Beat him, and you have it back."] : []),
    ...bills.map((uid) => `The Devil has a bill of sale on a card of yours. ${billWords(game, run, [uid])}`),
    ...(tab > 0 ? [`You owe the Company Store ${tab} ${money(game)}, and what you earn from now on pays it first.`] : []),
    ...(late === true ? ["The next plain fight you come to is a hard one."] : []),
    ...allOwed(game, r),
  ];
}

/** What a Pick-up brings, said before she goes there: a carriage and how many she has, or, of a full train, the money that comes instead. */
function pickUpSays(game: Game, run: RunState, r: TrainRun): string {
  const c = trainCount(game, run, r);
  return c.full ? `one of two riders, with some help. ${fullWords(game, c, "a rider brings")}` : `one of two riders, with a carriage and some help. You have ${countParts(c)[0]!}`;
}

/** The module's acts between fights: the train's own, and the road's. */
export const roadHub: HubActs<TrainRun> = {
  ...trainHub,
  menu: (game, run, r, at) => {
    if (at?.screen === "fence") return shopOffers(game, run);
    // At a stop that asks something, nothing else is offered beside it.
    const here = at === undefined || at.screen === "board" ? roadOffers(game, run) : [];
    return here.length > 0 ? here : trainHub.menu(game, run, r, at);
  },
  apply: (sim, r, payload) => {
    if (!payload.startsWith(ROAD_ACT)) return trainHub.apply(sim, r, payload);
    const base = r ?? trainRunInit(sim.game, sim.state.run);
    const next = isSale(payload) ? sellCard(sim, base, payload) : takeAtStop(sim, base, payload, STOP_SCENES);
    const { run } = sim.state;
    return rehang(sim.game, run, { ...next, berths: berthsHeld(run, next.berths) });
  },
  atFence: true,
  trap: (_game, payload) => TRAPS.has(payload),
  stands: (game, run, r, stop) => {
    if (stop.kind === "pickup") return r === null || [...(run.map?.taken ?? []), ...(run.map?.passed ?? [])].includes(stop.id) ? null : { says: pickUpSays(game, run, r) };
    const key = standsAt(run, r, stop);
    if (key === "deal") return { name: titleOf(`a${run.act}-deal`)!, says: "the Devil, with two offers" };
    // One of each name: a choice worded by what the run did is one choice.
    if (key !== null) return { name: titleOf(key)!, says: [...new Map(EVENTS[key].choices.map((c) => [c.key, c.name])).values()].join(", or ") };
    // Regression (a player's run, 2026-12-23): the last station had turned into a fight, and nothing said whose or why.
    if (roadOf(r).laid?.[stop.id]?.why === "tab") return { name: "The Repossession men, for what you owe the Company Store. Beat them, and you owe it nothing", says: "the Repossession men" };
    // The Lookout has seen the Trestle Gang, and says which stop it is.
    return stop.case === fight(CAST_FIGHTS.trestle_gang) && (r?.riders ?? []).includes("lookout") ? { name: titleOf("a3-saws")!, says: "the Trestle Gang, by what the Lookout saw" } : null;
  },
  scenes: (game, run) => (stopNow(game, run)?.scenes ?? []).filter((id) => Object.hasOwn(STOP_SCENES, id)),
  starts: (_game, _run, r) => {
    const mine = roadOf(r).fight;
    return mine === undefined ? null : fight(CAST_FIGHTS[mine.key as CastFight]);
  },
  owes,
};

/** The choices that give something with a catch, for the sim's bold player: the Devil's, and a debt. */
const TRAPS: ReadonlySet<string> = new Set(["siding", "carriages", "fire", "shelf", "rest", "sign", "trust", "tab", "shovel", "bottle", "boiler", "top_pen"].map((k) => ROAD_ACT + k));

/** The run set right after a step between fights (the module's `run.settle`). */
export function settleRoad(sim: Sim, r: TrainRun, after: RunStep): TrainRun {
  const { game, state } = sim;
  const { run } = state;
  if (after === "rest") restedOn(sim);
  if (after === "card") return rehang(game, run, r);
  if (after !== "day") return r;
  let out = r;
  if (run.day === 1) {
    // An act starts: what was owed to the last one, and the last one's chart, are behind it, and he takes what is his.
    out = offRoad(out, "stands", "laid", "answered", "late");
    if (out.owed !== undefined) out = { ...out, owed: inAct(out.owed, run.act) };
    return handOver(sim, run.act === 3 ? collect(sim, out) : out);
  }
  if (run.map?.act === run.act && roadOf(out).stands === undefined && run.map.stops.some((s) => s.kind === "unknown")) out = onRoad(out, { act: run.act, stands: dealt(run, out) });
  if (roadOf(out).late === true) out = turnHard(run, out);
  if ((roadOf(out).tab ?? 0) > 0 && run.act === 2 && atLastRow(run)) out = standBeforeTown(run, out);
  return out;
}

/** What the run adds to its own numbers: what the fittings and riders hold, and an act's wages gone. */
export function roadNumber(...[game, run, field]: Parameters<typeof runNumber>): number {
  const gone = trainRunOf(run)?.owed?.["no_wages"];
  return (field === "noFightGold" && gone !== undefined && inForce(gone, run.act, "normal") ? 1 : 0) + runNumber(game, run, field);
}
