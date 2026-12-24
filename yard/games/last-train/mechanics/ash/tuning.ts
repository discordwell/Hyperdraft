// The ash's numbers and its fork's switch. The pack states every key under `content.tuning.mech.ash`; the module reads them
// through `ashTuning`.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { AshTuning, TrainGameTuning } from "../types.ts";

export const ASH_TUNING: AshTuning = {
  // A Cinder held as the turn ends burns for 2, before the foes act. A highball throws one for every two carriages (one
  // for each filled the next hand of a train of seven).
  burn: 2,
  per: 2,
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

/** The Cinders a highball throws for the cars that ran: one for every `per`, rounded up, less what a fitting (`fewerCinders`) takes off. */
export const cindersThrown = (ran: number, ash: AshTuning, fewer: number): number => Math.max(0, Math.ceil(ran / ash.per) - fewer);
