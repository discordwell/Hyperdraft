// The ink's numbers and switches at draft numbers (the T4 architect, round 1, 2026-12-19), from section 5 of
// docs/yard/pelagic/mechanic/synthesis.md. Fork F2 (`ink-bill`) moves them by path (`tuning.mech.ink.<key>`).
// Shared: nobody edits it but the integrator.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { InkTuning, PelagicTuning } from "../types.ts";

export const INK_TUNING: InkTuning = {
  // 5, 16 #21: the nth ink costs the next draw and 2 x (n - 1) health; the first of each fight is given.
  bill: "drawAndHealth",
  step: 2,
  first: "given",
  form: "me",
};

/** The ink's tuning in this game: the content's `tuning.mech.ink` over the defaults. */
export function inkTuning(game: Game): InkTuning {
  const own = (game.content.tuning as Partial<PelagicTuning>).mech?.ink as Partial<InkTuning> | undefined;
  return own === undefined ? INK_TUNING : { ...INK_TUNING, ...own };
}
