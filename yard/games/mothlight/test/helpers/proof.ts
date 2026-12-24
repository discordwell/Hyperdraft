// What the proofs of the wiki's answers (wiki/questions.ts) are written with: the form of one, and the stops between the
// fights. Fights are laid out by test/table.ts. test/questions/*.ts hold the proofs by a question's id, and
// test/wiki-questions.test.ts plays them all and fails for a question with none.
//
// A proof shows what makes its answer true, the contrast included: that the wick doesn't light on a win is the next fight's
// Flame, beside the Flame of a turn ended on the same energy. One that would pass were the answer wrong proves nothing.

import { expect } from "vitest";
import type { ActNo, GameState, MapStop, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, legalAction, makeMap, newRun, observe, relicId, seed, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { choiceAt, waitingAt } from "../../mechanics/road.ts";
import { lanternOf } from "../../mechanics/wick.ts";
import { enc, legal, nums, page, play, quiet, withEnergy } from "../table.ts";

/** `says`: the way the answer goes, held against its first word. `shows`: what is played, in a line. */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly run: () => void };
export type Proofs = Readonly<Record<string, Proof>>;
/** The way an answer goes, by its first word. */
export const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

/** A hand of Cocoons, to fill one with. */
export const FILL = ["fold", "fold", "fold", "fold", "fold"];
export const ENERGY = game.content.economy.energy;
export const DRAW = game.content.tuning.draw;
/** A number in a card's words, by its place among them. */
export const n = (key: string, i = 0): number => nums(key)[i]!;
export const energyOf = (s: GameState): number => page(s).energy;
export const over = (s: GameState): boolean => s.screen.screen !== "encounter";
export const lit = (s: GameState): number => lanternOf(s.run).lit;
/** Every foe about to fall, with this on it. */
export const weak = (s: GameState, hp = 1, on: Readonly<Record<string, number>> = {}): GameState => {
  for (const e of enc(s).enemies) Object.assign(e, { hp, block: 0 }), Object.assign(e.statuses, on);
  return s;
};

// ---- between the fights --------------------------------------------------------------------------------------------------

export const keysOf = (state: GameState): string[] => observe(game, state).legal.map((l) => l.key);
export function act(state: GameState, key: string): GameState {
  const entry = legalAction(game, state, key);
  if (!entry) throw new Error(`No ${key} among ${keysOf(state).join(", ")}`);
  const result = step(game, state, entry.action);
  if (!result.ok) throw new Error(result.rejected.reason);
  return result.state;
}
export type Stands = { readonly act?: ActNo; readonly choice?: string; readonly lit?: number; readonly hp?: number; readonly gold?: number; readonly relics?: readonly string[]; readonly hard?: boolean };
export const start = (i: number, difficulty: "regular" | "hard" = "regular"): GameState => act(newRun(game, { seed: seed(i), difficulty }), "leaveRelic");
/** That run on a chart of the act, in front of a stop its chart has: the ones `is` says, or none. */
export function before(state: GameState, no: ActNo, is: (run: RunState, stop: MapStop) => boolean): MapStop | null {
  state.run.act = no;
  const map = makeMap(game, state.run, no), run = { ...state.run, map: { ...map, at: null, taken: [] } };
  // A run sails on from a stop that asks nothing more.
  const from = (stop: MapStop): MapStop | undefined => map.stops.find((s) => s.to.includes(stop.id) && !["dark", "wreck"].includes(s.kind));
  const stop = map.stops.find((s) => is(run, s) && from(s) !== undefined), last = stop && from(stop);
  if (stop === undefined || last === undefined) return null;
  Object.assign(state.run, { map: { ...map, at: last.id, taken: [last.id] }, day: last.row + 2 });
  return stop;
}
const KING = Object.values(game.content.enemies).find((e) => e.id === "moth_1_boss")!.name;
/** A run sailing into the first stop of this kind a chart of this act has, or the choice of that name. */
export function at(kind: string, set: Stands = {}): GameState {
  for (let i = 1; i <= 400; i++) {
    const state = start(i, set.hard === true ? "hard" : "regular"), stop = before(state, set.act ?? 1, (run, s) => s.kind === kind && (set.choice === undefined || choiceAt(run, s)?.id === set.choice));
    // The Buoy King gets up from a blow that leaves 1, and a beacon is met here to be won on it.
    if (stop === null || (kind === LAST_STOP && waitingAt(game, state.run, null, stop) === KING)) continue;
    Object.assign(state.run, { relics: (set.relics ?? []).map((r) => relicId(`moth_${r}`)), ...(set.hp === undefined ? {} : { hp: set.hp }), ...(set.gold === undefined ? {} : { gold: set.gold }) });
    if (set.lit !== undefined) state.run.mech = { ...state.run.mech, wick: { ...lanternOf(state.run), lit: set.lit, last: "lit" } as never };
    return act(state, `travel:${stop.id}`);
  }
  throw new Error(`no chart has ${kind} ${set.choice ?? ""}`);
}
/** A win on this much energy, every foe about to fall as it comes. */
export function wins(state: GameState, left: number): GameState {
  for (let i = 0; i < 40 && !over(state); i++) {
    const key = legal(weak(state)).find((k) => /^play:\d+:e\d+$/.test(k)), card = page(state).hand.find((h) => String(h.uid) === key?.split(":")[1]);
    state = key === undefined ? play(quiet(state), "endTurn:") : play(withEnergy(state, left + card!.cost!), key);
  }
  expect(over(state)).toBe(true);
  return state;
}
/** The page after a fight, gone through up to the chart, with what it offers left there. */
export function onTheChart(state: GameState): GameState {
  for (let i = 0; i < 20 && state.screen.screen === "reward"; i++) {
    const keys = keysOf(state);
    state = act(state, keys.find((k) => /^(leave|skip)/.test(k)) ?? keys[0]!);
  }
  return state;
}
