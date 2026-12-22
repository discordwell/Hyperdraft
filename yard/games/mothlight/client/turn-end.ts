// What ending the turn now costs you, up to the start of your next turn: the hits that get past your Block,
// and then your Bleeding, which Block does not stop.

import type { GameState } from "../../../packages/core/src/index.ts";
import { endTurnPlan, gameForRun } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

export type TurnEnd = { readonly hits: number; readonly bleeds: number };

export function turnEndOf(state: GameState): TurnEnd | null {
  const g = gameForRun(game, state.run);
  const plan = state.screen.screen === "encounter" && state.screen.enc.outcome === null ? endTurnPlan(g, state, "") : null;
  if (plan === null) return null;
  return { hits: plan.afterBlock, bleeds: plan.bleedNext };
}
