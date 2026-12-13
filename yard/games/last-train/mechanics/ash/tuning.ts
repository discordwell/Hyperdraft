// The ash's numbers and switches at the draft numbers of docs/yard/last-train/mechanic/synthesis.md (3.6, 8.3, fork F2).
// The pack states every key under `content.tuning.mech.ash`; the module reads them through `ashTuning`. Owned by the T4
// architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { AshTuning, TrainGameTuning } from "../types.ts";

export const ASH_TUNING: AshTuning = {
  // 3.6: a Cinder held at the whistle burns for 2 at the next turn's start; Asbestos Gloves' 1; Spark Arrestor's 2 fewer.
  burn: 2,
  gloves: 1,
  arrestor: 2,
  // Fork F2's built arm.
  cinders: "burn",
};

/** The ash's tuning in this game: the content's `tuning.mech.ash` over the defaults. */
export function ashTuning(game: Game): AshTuning {
  const own = (game.content.tuning as Partial<TrainGameTuning>).mech?.ash as Partial<AshTuning> | undefined;
  return own === undefined ? ASH_TUNING : { ...ASH_TUNING, ...own };
}
