// The ash's numbers and its fork's switch. The pack states every key under `content.tuning.mech.ash`; the module reads them
// through `ashTuning`.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { AshTuning, TrainGameTuning } from "../types.ts";

export const ASH_TUNING: AshTuning = {
  // A Cinder held as the turn ends burns for 2, before the foes act; Asbestos Gloves' 1. A highball throws one for every
  // two carriages (one for each filled the next hand of a train of seven); Spark Arrestor one fewer.
  burn: 2,
  gloves: 1,
  per: 2,
  arrestor: 1,
  // Fork F2's built arm.
  cinders: "burn",
};

/** The ash's tuning in this game: the content's `tuning.mech.ash` over the defaults. */
export function ashTuning(game: Game): AshTuning {
  const own = (game.content.tuning as Partial<TrainGameTuning>).mech?.ash as Partial<AshTuning> | undefined;
  return own === undefined ? ASH_TUNING : { ...ASH_TUNING, ...own };
}

/** The Cinders a highball throws for the cars that ran: one for every `per`, rounded up, less the Spark Arrestor's. */
export const cindersThrown = (ran: number, ash: AshTuning, arrestor: boolean): number => Math.max(0, Math.ceil(ran / ash.per) - (arrestor ? ash.arrestor : 0));
