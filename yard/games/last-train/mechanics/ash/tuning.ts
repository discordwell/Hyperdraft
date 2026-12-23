// The ash's numbers and its fork's switch. The pack states every key under `content.tuning.mech.ash`; the module reads them
// through `ashTuning`.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { AshTuning, TrainGameTuning } from "../types.ts";

export const ASH_TUNING: AshTuning = {
  // A Cinder held as the turn ends burns for 2, before the foes act. A highball drops one for every two carriages.
  burn: 2,
  per: 2,
  // 2026-12-23, LN227: into the ash pan, not onto the next hand, so a hand is five real cards.
  lands: "pan",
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
