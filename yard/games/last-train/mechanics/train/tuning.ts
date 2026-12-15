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
  // 3.3, LN285 fork chain: closed on `loop` by T5 r1 (bible/forks.json `settled`): the Works deck's best turn 76 against
  // 40 and its late growth 1.57 against 1.52, no fight capped on either arm, a tie going to swing.
  chain: "loop",
  // 3.7, 14 decision 6, fork F4; LN285 builds Hold as the other arm (the T3 referee's finding 4).
  carHit: "loose",
  hold: 10,
  // 8.3, LN285 fork flying-switch: closed on `flatcar` by T5 r1: all three arms' lifts stayed under Cowbell's, and of
  // those the one that keeps a place (LN139); `free` paid on 30 of about 50 turns in play.
  flyingSwitch: "flatcar",
  // 10.1, 14 decision 7, fork F6. T5 r2 (2026-12-15): 1 Strength a card on the hook, from 3. Beside the ramp of 1 a move,
  // 3 a card made the engine's hits climb about 2.5 a turn, and the hook, not the engine's health, killed the starter: at
  // 3 the measuring player beat the Hangman Express in 17 of 80 bare runs, at engine health 60 in 14, at 1 in 51; at 2
  // in 61 of 200 census runs, at 1 in 111 (run/changes.tsv). The steal is still the threat: the car leaves the train.
  hook: "fight",
  hangmanStep: 1,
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
  // T5 r1 finding 2: the growth the T3 simulation and the forks' job measured, a Pick-up after the first fight won in each
  // act and Buck's after the second in Act 1, held by the pack until A1's Pick-up stop replaces it.
  pickUps: [
    { act: 1, after: 1 },
    { act: 1, after: 2 },
    { act: 2, after: 1 },
    { act: 3, after: 1 },
  ],
};

/** The train's tuning in this game: the content's `tuning.mech.train` over the defaults. */
export function trainTuning(game: Game): TrainTuning {
  const own = (game.content.tuning as Partial<TrainGameTuning>).mech?.train as Partial<TrainTuning> | undefined;
  return own === undefined ? TRAIN_TUNING : { ...TRAIN_TUNING, ...own };
}
