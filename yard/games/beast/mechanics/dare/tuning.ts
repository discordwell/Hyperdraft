// The dare's numbers at the draft numbers of docs/yard/beast/mechanic/synthesis.md section 6, and its trophies' (A3 r1
// synthesis 6; the run's results/A3/r1/p0/synthesis.md). The pack states every key under `content.tuning.mech.dare`;
// the module reads them through `dareTuning`, never from this constant. Owned by the T4 architect; A3 r1's P-dares adds
// the trophies' keys beside types.ts `DareTuning` (the contract's), which the integrator may fold into it.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { BeastTuning, DareTuning } from "../types.ts";

/** The dare's numbers and its trophies' (`DareTuning` and Prize Budget's price). */
export type DareNumbers = DareTuning & {
  /** Prize Budget's price (A3 r1 synthesis 6.4, a draft number): every dare taken while it is held forfeits this much more health. */
  readonly budgetPrice: number;
  /** What a won dare on bars to spare pays (Double Dare; the cards round, 2026-12-22). */
  readonly tightPays: number;
  /** The bars a won dare that says so puts up as the next fight starts (Last to Leave's better face; 2026-12-22). */
  readonly aheadBars: number;
  /** What a dare on a clean break pays (clean.ts), before its card's more for each head. */
  readonly cleanPays: number;
};

export const DARE_TUNING: DareNumbers = {
  forfeit: 7,
  step: 3,
  // "Won: prize money by the bet's size" (6): 5 a head, round 1's number; A6 prices it against the Shop's stock.
  paysPerHead: 5,
  budgetPrice: 2,
  tightPays: 15,
  aheadBars: 14,
  cleanPays: 10,
};

/** The dare's tuning in this game: the content's `tuning.mech.dare` over the defaults. */
export function dareTuning(game: Game): DareNumbers {
  const own = (game.content.tuning as Partial<BeastTuning>).mech?.dare as Partial<DareNumbers> | undefined;
  return own === undefined ? DARE_TUNING : { ...DARE_TUNING, ...own };
}
