// The dare's numbers at the draft numbers of docs/yard/beast/mechanic/synthesis.md section 6. The pack states every key
// under `content.tuning.mech.dare`; the module reads them through `dareTuning`, never from this constant. Owned by the
// T4 architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { BeastTuning, DareTuning } from "../types.ts";

export const DARE_TUNING: DareTuning = {
  forfeit: 7,
  step: 3,
  // "Won: prize money by the bet's size" (6): 5 a head, round 1's number; A6 prices it against Nan's stock.
  paysPerHead: 5,
};

/** The dare's tuning in this game: the content's `tuning.mech.dare` over the defaults. */
export function dareTuning(game: Game): DareTuning {
  const own = (game.content.tuning as Partial<BeastTuning>).mech?.dare as Partial<DareTuning> | undefined;
  return own === undefined ? DARE_TUNING : { ...DARE_TUNING, ...own };
}
