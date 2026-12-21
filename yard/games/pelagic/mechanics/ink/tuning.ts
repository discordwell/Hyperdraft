// The ink's numbers and switches (the T4 architect, round 1, 2026-12-19, from section 5 of
// docs/yard/pelagic/mechanic/synthesis.md; its standing arm the ink's designer's, 2026-12-21). Fork F2 (`ink-bill`)
// moves them by path (`tuning.mech.ink.<key>`): the bill, its step, the first ink, and what an ink does (`form`).
// Shared: nobody edits it but the integrator.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { InkTuning, PelagicTuning } from "../types.ts";

export const INK_TUNING: InkTuning = {
  // The owner, 2026-12-21: the game never uses a player's ability for her, so no ink is given; ink is stronger (the
  // hunt's strikes do nothing to her or her followers) and costs no draw ("costs HP and your draw to save you some HP" is
  // the fault). Measured against the other forms and bills in hd-scratch/pelagic-design/ink.md: the nth ink of a fight
  // costs 3 x (n - 1) health, so the first is free and the strongest player inks when a hit is worth it.
  bill: "rising",
  step: 3,
  first: "chosen",
  form: "stop",
};

/**
 * The ink as T4 built it (synthesis 5): the first ink of each fight given as her first turn ends, what reaches Maren
 * halved, and the nth ink billed the next draw and 2 x (n - 1) health. A switch's arm (bible/forks.json `ink-bill`
 * "as-built"), and the arm test/ink.test.ts and test/bill.test.ts play.
 */
export const INK_AS_BUILT: InkTuning = { bill: "drawAndHealth", step: 2, first: "given", form: "me" };

/** The ink's tuning in this game: the content's `tuning.mech.ink` over the defaults. */
export function inkTuning(game: Game): InkTuning {
  const own = (game.content.tuning as Partial<PelagicTuning>).mech?.ink as Partial<InkTuning> | undefined;
  return own === undefined ? INK_TUNING : { ...INK_TUNING, ...own };
}
