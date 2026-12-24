// The road's own part of the run (types.ts `RoadRun`), and the run's health, money, cards and train as the stops change
// them, each told by the chassis's own event.

import type { CardId, CardUid, Game, RewardChoice, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardDef, cardLabel, createCard, deckCards, dropFromRun, emitMech, gainPlace, moneyWord, raiseMostHealth, tierMark, wordsOf } from "../../../../packages/core/src/index.ts";
import type { RoadRun, TrainRun } from "../types.ts";
import { TRAIN } from "../types.ts";
import { roomFor, trainCount } from "../train/carriages.ts";
import { trainTell } from "../train/tells.ts";
import { trainTuning } from "../train/tuning.ts";

const NOTHING: RoadRun = {};
export const roadOf = (r: TrainRun | null): RoadRun => r?.road ?? NOTHING;
/** The run with some of the road's part of it changed. */
export const onRoad = (r: TrainRun, more: RoadRun): TrainRun => ({ ...r, road: { ...r.road, ...more } });
/** The run with some of it forgotten. */
export function offRoad(r: TrainRun, ...keys: readonly (keyof RoadRun)[]): TrainRun {
  if (r.road === undefined) return r;
  const road: Record<string, unknown> = { ...r.road };
  for (const k of keys) delete road[k];
  return { ...r, road: road as RoadRun };
}

/** The train's state in the run, or null before a run has one. */
export const trainRunOf = (run: RunState): TrainRun | null => (run.mech?.[TRAIN] ?? null) as unknown as TrainRun | null;

export const money = (game: Game): string => moneyWord(wordsOf(game));

/** Money comes to her, and what she owes at the Company Store takes its part of it first. */
export function earn(sim: Sim, r: TrainRun, n: number): TrainRun {
  sim.state.run.gold += n;
  sim.log.emit({ e: "gold", delta: n, after: sim.state.run.gold });
  return n > 0 ? tabTakes(sim, r, n) : r;
}

/** The tab takes its part of what was earned (the module's `earned`). */
export function tabTakes(sim: Sim, r: TrainRun, n: number): TrainRun {
  const tab = roadOf(r).tab ?? 0;
  const pays = Math.min(tab, n);
  if (pays <= 0) return r;
  sim.state.run.gold -= pays;
  sim.log.emit({ e: "gold", delta: -pays, after: sim.state.run.gold });
  return pays === tab ? offRoad(r, "tab") : onRoad(r, { tab: tab - pays });
}

/** Health lost between fights: never the last of it, which no choice may ask (steps.ts `can`). */
export function loseHealth(sim: Sim, n: number): void {
  const run = sim.state.run;
  run.hp = Math.max(1, run.hp - n);
  sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -n, after: run.hp, cause: "damage" });
}

/** Her most health goes up, with as much health, or down. */
export function changeMost(sim: Sim, n: number): void {
  const run = sim.state.run;
  if (n > 0) return void raiseMostHealth(sim, n);
  run.maxHp += n;
  if (run.hp > run.maxHp) loseHealth(sim, run.hp - run.maxHp);
}

/** Carriages join the train; those past its cap pay what a Pick-up's riders do. */
export function addCarriages(sim: Sim, r: TrainRun, n: number): TrainRun {
  const t = trainTuning(sim.game);
  let out = r;
  for (let i = 0; i < n; i++) {
    const room = roomFor(sim.game, out, 1) === 1;
    out = room ? { ...out, flatcars: out.flatcars + 1 } : earn(sim, out, t.pickUpAtCap);
    const now = room ? trainCount(sim.game, sim.state.run, out).has : 0;
    emitMech(sim, TRAIN, "pickUp", now, () => trainTell({ by: TRAIN, ev: "pickUp", n: now }, wordsOf(sim.game)) ?? "");
  }
  return out;
}

/** A card joins the deck. */
export function gainCard(sim: Sim, card: CardId, tier: number): CardUid {
  const uid = createCard(sim.state.run, card, tier, "run", gainPlace(sim.state));
  sim.log.emit({ e: "cardGained", card: uid, def: card, tier, lifetime: "run" });
  return uid;
}

/** A card leaves the deck for good. */
export const dropCard = (sim: Sim, uid: CardUid): void => dropFromRun(sim, uid);

/** A fitting comes off the train. */
export function dropFitting(sim: Sim, id: string): void {
  const run = sim.state.run;
  run.relics = run.relics.filter((x) => x !== id);
}

/** A card of the deck as the screens name it, at its tier. */
export function labelOf(game: Game, run: RunState, uid: number): string {
  const c = run.deck[uid as CardUid];
  if (c === undefined) return "a card";
  const def = cardDef(game.content, c.card);
  return cardLabel({ name: def.name, tierMark: tierMark(game, def, c.tier) });
}

/** The cards of the deck, one of each name and tier. */
export function oneOfEach(game: Game, run: RunState, uids: readonly CardUid[] = deckCards(run).map((c) => c.uid)): { readonly uid: CardUid; readonly label: string }[] {
  const seen = new Set<string>();
  return uids.flatMap((uid) => {
    const label = labelOf(game, run, uid);
    if (seen.has(label)) return [];
    seen.add(label);
    return [{ uid, label }];
  });
}

/** A page of one choice, after which the stop's day ends (core run/rewards.ts `finishRewards`). */
export function openChoice(sim: Sim, choice: RewardChoice): void {
  sim.state.screen = { screen: "reward", queue: [choice], later: [], followUps: [], bossClosed: false };
}
