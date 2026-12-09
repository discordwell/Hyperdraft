// The noise's numbers and switches at the draft numbers of docs/yard/delve/mechanic/synthesis.md (2.10, 6.2). A3, A4
// and A6 set the game's numbers; these are the probe's. The pack states every key under `content.tuning.mech.noise`,
// so an override or a variant file reaches each by path; the module reads them through `noiseTuning`.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { NoiseTuning } from "../types.ts";
import type { DelveTuning } from "../x4b.ts";

export const NOISE_TUNING: NoiseTuning = {
  unit: 10,
  ore: 10,
  ring: 10,
  mark: 3,
  actStep: 12,
  delay: [1, 2],
  hpPerLevel: 3000,
  hitPerLevel: 2,
};

/** The noise's tuning in this game: the content's `tuning.mech.noise` over the defaults. */
export function noiseTuning(game: Game): NoiseTuning {
  const own = (game.content.tuning as Partial<DelveTuning>).mech?.["noise"] as Partial<NoiseTuning> | undefined;
  return own === undefined ? NOISE_TUNING : { ...NOISE_TUNING, ...own };
}
