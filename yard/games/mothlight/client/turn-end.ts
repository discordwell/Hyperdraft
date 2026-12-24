// What ending the turn now costs you, up to the start of your next turn (core's `EndTurnPlan.lost`), and what takes it: the hits
// that get past your Block, and then your Bleeding, which Block does not stop.

import type { GameState } from "../../../packages/core/src/index.ts";
import { endTurnPlan, gameForRun } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

export type TurnEnd = { readonly lost: number; readonly falls: boolean; readonly hits: number; readonly bleeds: number };

export function turnEndOf(state: GameState): TurnEnd | null {
  const g = gameForRun(game, state.run);
  const plan = state.screen.screen === "encounter" && state.screen.enc.outcome === null ? endTurnPlan(g, state, "") : null;
  if (plan === null) return null;
  return { lost: plan.lost, falls: plan.falls, hits: plan.afterBlock, bleeds: plan.bleedNext };
}
