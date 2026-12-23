// A run standing at a stop of the road (test/road.test.ts): the act's chart as the seed makes it, the train at its first stop of a
// kind, with what the test wants there; and what a step changed, as a player would count it.

import type { ActNo, GameEvent, GameState, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { caseDef, cloneState, createCard, createLog, deckCards, ensureMap, gainPlace, newRun, seed, standOnStop, startEncounter } from "../../../../packages/core/src/index.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { card, fight, fitting } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import type { StopNow, Way } from "../../mechanics/road/index.ts";
import { stopNow } from "../../mechanics/road/index.ts";
import type { Standing } from "../../mechanics/road/chart.ts";
import type { TrainRun } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { runTrain, take } from "./chart-walk.ts";

export type Difficulty = "regular" | "hard";
export const DIFFICULTIES: readonly Difficulty[] = ["regular", "hard"];

/** The run a stop is met by. Money, health and cards enough for anything asked, unless the test says otherwise. */
export type Run = {
  readonly act?: ActNo;
  readonly seed?: number;
  readonly difficulty?: Difficulty;
  readonly hp?: number;
  readonly money?: number;
  readonly cards?: readonly CardKey[];
  readonly fittings?: readonly FittingKey[];
  readonly train?: Partial<TrainRun>;
};

/** A run between fights at the start of an act, Buck's cards left and nothing fought yet. */
export function between(x: Run = {}): GameState {
  const s = cloneState(newRun(game, { seed: seed(x.seed ?? 1), difficulty: x.difficulty ?? "regular" }));
  const { gift: _gift, ...train } = runTrain(s);
  const { run } = s;
  run.act = x.act ?? 1;
  run.day = 1;
  delete run.map;
  run.gold = x.money ?? 200;
  run.hp = x.hp ?? run.maxHp - 30;
  for (const key of x.cards ?? ["steam_hammer", "cowhand", "coal_shovel"]) createCard(run, card(key), 0, "run", gainPlace(s));
  run.relics = [...run.relics, ...(x.fittings ?? []).map((k): RelicId => fitting(k))];
  run.mech = { ...run.mech, [TRAIN]: { ...train, ...x.train } };
  s.screen = { screen: "board" };
  ensureMap({ game, state: s, log: createLog(false) });
  return s;
}

/** The same run at the first stop of a kind on the act's chart. `stands`: what stands at its Unknown stops. */
export function standing(kind: "unknown" | "pickup" | "find" | "shop" | "water", x: Run & { readonly stands?: Standing } = {}): GameState {
  const s = between(x);
  if (x.stands !== undefined) {
    const { road } = runTrain(s);
    const stands = Object.fromEntries(s.run.map!.stops.filter((o) => o.kind === "unknown").map((o) => [o.id, x.stands!]));
    s.run.mech = { ...s.run.mech, [TRAIN]: { ...runTrain(s), road: { ...road, act: s.run.act, stands } } };
  }
  standOnStop({ game, state: s, log: createLog(false) }, kind);
  return s;
}

/** The first run, by seed, a test's condition holds for. */
export function firstRun(of: (runSeed: number) => GameState | null): GameState {
  for (let i = 1; i <= 200; i++) {
    const s = of(i);
    if (s !== null) return s;
  }
  throw new Error("no seed under 200 makes such a run");
}

/** What the stop asks. */
export function asks(s: GameState): StopNow {
  const now = stopNow(game, s.run);
  if (now === null) throw new Error(`the train stands at nothing that asks (${s.run.map?.at})`);
  return now;
}
export const wayOf = (s: GameState, choice: string): Way => {
  const w = asks(s).ways.find((x) => x.payload === `road:${choice}`);
  if (w === undefined) throw new Error(`no ${choice} at ${s.run.map?.at}: ${asks(s).ways.map((x) => x.payload).join(" ")}`);
  return w;
};

/** Takes a choice of the stop by its payload, after "road:". */
export const choose = (s: GameState, choice: string): { readonly state: GameState; readonly events: readonly GameEvent[] } => take(s, `mech:train:road:${choice}`);

/** The run in a fight of the game, started as a stop starts one. */
export function inFight(s: GameState, key: FightKey): GameState {
  const state = cloneState(s);
  state.screen = { screen: "board" };
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight(key), soured: false, street: { act: state.run.act, day: state.run.day } });
  return state;
}
export const tierOf = (key: FightKey): string => caseDef(game.content, fight(key)).tier;

/** What a run has, as a player counts it. */
export const has = (s: GameState) => {
  const r = runTrain(s);
  const run: RunState = s.run;
  return { health: run.hp, most: run.maxHp, money: run.gold, carriages: r.flatcars, cards: deckCards(run).length, fittings: run.relics.length };
};
export type Has = ReturnType<typeof has>;
/** What changed between two states, what did not left out. */
export function changed(a: GameState, b: GameState): Partial<Has> {
  const [x, y] = [has(a), has(b)];
  return Object.fromEntries((Object.keys(x) as (keyof Has)[]).filter((k) => x[k] !== y[k]).map((k) => [k, y[k] - x[k]]));
}
