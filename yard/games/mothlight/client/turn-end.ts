// What ending the turn now costs you, up to the start of your next turn: what a Black Candle takes, the hits that get
// past your Block, and then your Bleeding, which Block does not stop.

import type { GameState } from "../../../packages/core/src/index.ts";
import { endTurnPlan, gameForRun, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { wickOf } from "../mechanics/wick.ts";

export type TurnEnd = { readonly hits: number; readonly bleeds: number; readonly candle: number };

export function turnEndOf(state: GameState): TurnEnd | null {
  const g = gameForRun(game, state.run);
  const plan = state.screen.screen === "encounter" && state.screen.enc.outcome === null ? endTurnPlan(g, state, "") : null;
  if (plan === null) return null;
  const page = observe(g, state).screen;
  const wick = page.view === "encounter" ? wickOf(page) : null;
  const candle = page.view !== "encounter" || wick === null || wick.ones.includes(page.energy) ? 0 : wick.candle;
  return { hits: plan.afterBlock, bleeds: plan.bleedNext, candle };
}
