// The ash's numbers and its fork's switch. The pack states every key under `content.tuning.mech.ash`; the module reads them
// through `ashTuning`.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { AshTuning, TrainGameTuning } from "../types.ts";

export const ASH_TUNING: AshTuning = {
  // A Cinder held as the turn ends burns for 2, before the foes act.
  burn: 2,
  // 26 December 2026, the owner: "coals by default can be removed by paying 1 energy", and "Coals should cost 1 to play w/ asbestos gloves".
  costs: 1,
  // Fork F2's built arm.
  cinders: "burn",
};

const read = new WeakMap<Partial<AshTuning>, AshTuning>();

/** The ash's tuning in this game: the content's `tuning.mech.ash` over the defaults. */
export function ashTuning(game: Game): AshTuning {
  const own = (game.content.tuning as Partial<TrainGameTuning>).mech?.ash as Partial<AshTuning> | undefined;
  if (own === undefined) return ASH_TUNING;
  let t = read.get(own);
  if (t === undefined) read.set(own, (t = { ...ASH_TUNING, ...own }));
  return t;
}

/**
 * The Cinders a highball drops into the discard pile for the cars that ran: one for each, less what a fitting (`fewerCinders`)
 * takes off. One for every two was counted beside it (Hard, twenty starts, 2026-12-23): it saved about 2 health a fight,
 * and in Act 3 a Highball was then nearly always right, so the lever was no choice.
 */
export const cindersThrown = (ran: number, fewer: number): number => Math.max(0, ran - fewer);
