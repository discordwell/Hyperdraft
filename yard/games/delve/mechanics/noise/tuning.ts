// The noise's numbers and switches at the draft numbers of docs/yard/delve/mechanic/synthesis.md (2.10, 6.2). A3, A4
// and A6 set the game's numbers; these are the probe's. The pack states every key under `content.tuning.mech.noise`,
// so an override or a variant file reaches each by path; the module reads them through `noiseTuning`.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { DelveTuning, NoiseTuning } from "../types.ts";

export const NOISE_TUNING: NoiseTuning = {
  unit: 10,
  ore: 10,
  ring: 10,
  mark: 3,
  actStep: 12,
  delay: [1, 2],
  hpPerLevel: 3000,
  hitPerLevel: 2,
  // LN28 (2026-12-09, the maintainer; synthesis 12.1): a plain fight's cell adds one noise to the act's count, a harder
  // fight's two. A1's first numbers; A2 and A4 tune them.
  cell: 10,
  cellHarder: 20,
  // Fork won-fight (LN36 (3), 2026-12-09, the maintainer): the decided arm stands; "comes" is the arm A2 measures.
  wonFight: "cancels",
};

/** The noise's tuning in this game: the content's `tuning.mech.noise` over the defaults. */
export function noiseTuning(game: Game): NoiseTuning {
  const own = (game.content.tuning as Partial<DelveTuning>).mech?.["noise"] as Partial<NoiseTuning> | undefined;
  return own === undefined ? NOISE_TUNING : { ...NOISE_TUNING, ...own };
}

/** A count of noise as a person says it: "1", "1.5" (a ring of 15 units is one and a half). */
export const noiseNumber = (n: number): string => String(Math.round(n * 10) / 10);
