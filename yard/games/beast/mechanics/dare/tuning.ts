// The dare's numbers at the draft numbers of docs/yard/beast/mechanic/synthesis.md section 5. The pack states every key
// under `content.tuning.mech.dare`; the module reads them through `dareTuning`, never from this constant.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { BeastTuning, DareTuning } from "../types.ts";

export const DARE_TUNING: DareTuning = {
  forfeit: 7,
  step: 3,
  // The simulation pays a won dare by its bet (sim.py); A6 prices it against Nan's stock (fork `dare`).
  paysPerHead: 5,
  rule: "by-card",
};

/** The dare's tuning in this game: the content's `tuning.mech.dare` over the defaults. */
export function dareTuning(game: Game): DareTuning {
  const own = (game.content.tuning as Partial<BeastTuning>).mech?.dare as Partial<DareTuning> | undefined;
  return own === undefined ? DARE_TUNING : { ...DARE_TUNING, ...own };
}
