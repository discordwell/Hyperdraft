// The train's numbers and switches. The pack states every key under `content.tuning.mech.train`, so an override or a
// fork's arm reaches each by path; the module reads them through `trainTuning`, never from this constant. The section
// numbers are docs/yard/last-train/mechanic/synthesis.md's.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { TrainGameTuning, TrainTuning } from "../types.ts";

export const TRAIN_TUNING: TrainTuning = {
  // 3.1: three flatcars, one more a Pick-up, to eight.
  startFlatcars: 3,
  cap: 8,
  // 3.2, promise 1: coupling costs at least 1 (draft-1; 13.3: free coupling wins three times the runs).
  layFloor: 1,
  // 3.4, 14 decision 2, fork F1.
  firesAtCoupling: true,
  // 3.4, 14 decision 4, fork F2. At 2 a highball was the best end of 1 turn in 12, since the energy buys two cards; at 1
  // it is of 1 in 5 (players/levers.ts, three trains, three acts).
  highball: 1,
  // Wide open is a highball and a fire: a full turn's energy.
  wideOpen: 2,
  // What a carriage that burns up does to every foe.
  burnUp: 3,
  // 3.3, LN285 fork chain: closed on `loop` by T5 r1 (bible/forks.json `settled`): the Works deck's best turn 76 against
  // 40 and its late growth 1.57 against 1.52, no fight capped on either arm, a tie going to swing.
  chain: "loop",
  // 3.7, 14 decision 6, fork F4; LN285 builds Hold as the other arm (the T3 referee's finding 4).
  carHit: "loose",
  hold: 10,
  // Two of the Devil's take a Cowlossus of 30 off the train, and four one of 50.
  wreck: 15,
  // 10.1, 14 decision 7, fork F6. T5 r2 (2026-12-15): 1 Strength a card on the hook, from 3. Beside the ramp of 1 a move,
  // 3 a card made the engine's hits climb about 2.5 a turn, and the hook, not the engine's health, killed the starter: at
  // 3 the measuring player beat the Hangman Express in 17 of 80 bare runs, at engine health 60 in 14, at 1 in 51; at 2
  // in 61 of 200 census runs, at 1 in 111 (run/changes.tsv). The steal is still the threat: the car leaves the train.
  hook: "fight",
  hangmanStep: 1,
  // 10.2; LN285's fork town (the T3 referee's finding 10).
  townModels: 2,
  overflow: "none",
  // 3.4: the owner's Runaway Boiler, "1 damage for every 5 Heat" (LN217, 2026-12-13).
  boilerEvery: 5,
  // LN286: a Pick-up at the cap pays a plain fight's money; the back car is gone from The Back Car to the Hangman's fall.
  // The Pick-ups themselves are the chart's (content/map.ts): its Pick-up stops and Buck at Act 1's first switch.
  pickUpAtCap: 3,
  backCar: "short",
  // Nothing is handed over in the game, and everything is given: only the variants made for measuring change these.
  handedDeck: [],
  handedFittings: [],
  handedCars: 0,
  handedMore: [],
  gives: true,
  ridersCarriages: false,
};

const read = new WeakMap<Partial<TrainTuning>, TrainTuning>();

/** The train's tuning in this game: the content's `tuning.mech.train` over the defaults. */
export function trainTuning(game: Game): TrainTuning {
  const own = (game.content.tuning as Partial<TrainGameTuning>).mech?.train as Partial<TrainTuning> | undefined;
  if (own === undefined) return TRAIN_TUNING;
  let t = read.get(own);
  if (t === undefined) read.set(own, (t = { ...TRAIN_TUNING, ...own }));
  return t;
}
