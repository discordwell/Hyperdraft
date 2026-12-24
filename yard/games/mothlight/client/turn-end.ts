// What ending the turn now costs you, up to the start of your next turn (core's `EndTurnPlan.lost`), and what takes it: the hits
// that get past your Block, and then your Bleeding, which Block does not stop.

import type { GameState } from "../../../packages/core/src/index.ts";
import { endTurnPlan, gameForRun, legalActions, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

export type TurnEnd = { readonly lost: number; readonly falls: boolean; readonly hits: number; readonly bleeds: number };

/** The energy your next turn starts with, played out: where that is not what every turn starts with (Owe the Ferryman). Null where the turn's end ends the fight. */
export function nextEnergyOf(state: GameState): number | null {
  const g = gameForRun(game, state.run), end = legalActions(g, state).find((l) => l.action.t === "endTurn" && l.action.payload === "");
  const r = end === undefined ? null : step(g, state, end.action);
  return r === null || !r.ok || r.state.screen.screen !== "encounter" || r.state.screen.enc.outcome !== null ? null : r.state.screen.enc.player.energy;
}

export function turnEndOf(state: GameState): TurnEnd | null {
  const g = gameForRun(game, state.run);
  const plan = state.screen.screen === "encounter" && state.screen.enc.outcome === null ? endTurnPlan(g, state, "") : null;
  if (plan === null) return null;
  return { lost: plan.lost, falls: plan.falls, hits: plan.afterBlock, bleeds: plan.bleedNext };
}
