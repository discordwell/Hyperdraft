// The train's numbers and switches at the draft numbers of docs/yard/last-train/mechanic/synthesis.md (sections 3, 8.3,
// 10 and 12.3; LN285, LN286). A3, A4 and A6 set the game's numbers; these are the probe's. The pack states every key
// under `content.tuning.mech.train`, so an override or a fork's arm reaches each by path; the module reads them through
// `trainTuning`, never from this constant. Owned by the T4 architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { TrainGameTuning, TrainTuning } from "../types.ts";

export const TRAIN_TUNING: TrainTuning = {
  // 3.1: three flatcars, one more a Pick-up, to eight; Long Siding two past the cap.
  startFlatcars: 3,
  cap: 8,
  longSiding: 2,
  // 3.2, promise 1: coupling costs at least 1 (draft-1; 13.3: free coupling wins three times the runs).
  layFloor: 1,
  // 3.4, 14 decision 2, fork F1.
  firesAtCoupling: true,
  // 3.4, 14 decision 4, fork F2; 8.3's Bigger Whistle.
  highball: 2,
  biggerWhistle: 1,
  // 3.3: the document's rule is the built arm; LN285 builds the other (the T3 referee's finding 6).
  chain: "none",
  // 3.7, 14 decision 6, fork F4; LN285 builds Hold as the other arm (the T3 referee's finding 4).
  carHit: "loose",
  hold: 10,
  // 8.3 as written is the built arm; LN285 builds the priced ones (the T3 referee's finding 5).
  flyingSwitch: "free",
  // 10.1, 14 decision 7, fork F6.
  hook: "fight",
  hangmanStep: 3,
  // 10.2; LN285's fork town (the T3 referee's finding 10).
  townModels: 2,
  overflow: "none",
  // 3.4 and 8.3: the owner's Runaway Boiler, "1 damage for every 5 Heat" (LN217, 2026-12-13); Brass Boiler's 10.
  boilerEvery: 5,
  brassBoiler: 10,
  // 8.3.
  gauge: 1,
  bigStack: 1,
  ashPan: 2,
  // LN286: a Pick-up at the cap pays a plain fight's scrip; the back car is gone from The Back Car to the Hangman's fall.
  pickUpAtCap: 15,
  backCar: "short",
};

/** The train's tuning in this game: the content's `tuning.mech.train` over the defaults. */
export function trainTuning(game: Game): TrainTuning {
  const own = (game.content.tuning as Partial<TrainGameTuning>).mech?.train as Partial<TrainTuning> | undefined;
  return own === undefined ? TRAIN_TUNING : { ...TRAIN_TUNING, ...own };
}
