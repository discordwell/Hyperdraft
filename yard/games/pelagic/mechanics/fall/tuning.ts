// The fall's numbers and switches at draft numbers (the T4 architect, round 1, 2026-12-19), from sections 3, 4, 8.1,
// 11 and 12 of docs/yard/pelagic/mechanic/synthesis.md. Every fork of 14.3 stands at its built arm; T5 moves an arm by
// path (`tuning.mech.fall.<key>`, bible/forks.json). The pack states `FALL_TUNING` in `content.tuning.mech.fall`, so
// an override reaches every number here. Shared: nobody edits it but the integrator.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { FallTuning, PelagicTuning } from "../types.ts";

export const FALL_TUNING: FallTuning = {
  // 3.2 step 4, 3.5, 16 #26, LN2083: six followers a side.
  floor: 6,
  // 3.2 step 6, promise 3, 12: eight, seven from Act 3 (Maren's arms). Four to open, and turn one's own draw of two makes
  // six in hand (F15; six and a draw of one under T4's draw).
  hand: { limit: 8, late: 7, lateAct: 3, opening: 4 },
  eat: 2,
  deathMost: 3,
  // 4, 16 #7, LN2075: Vent pays 4 a food; fork F6's other arm is 2.
  vent: 4,
  hunterFeed: { form: "grows", heal: 3 },
  // A fight that runs long (the owner, 2026-12-21: "Maybe after N turns fish start scaling?"): from turn 20 the hunter
  // Grows 1 as each of her turns starts. None of the expert's 2,787 fights in whole Hard runs came to turn 20, 99 in 100
  // were over by turn 13, and the owner's own longest of 35 was 10 (synthesis 3.4).
  late: { from: 20, grow: 1 },
  eel: "gulp",
  inkLine: "oneShot",
  // 11.3: a reward leans 3, 2, 1 (all of a card's colours held, some or colourless, none). The shop's 2, 2, 1 with one card
  // of a colour the deck lacks is the content to set once the trunk's shop shelves land (LN2068a): nothing reads `shop`
  // or `missing` yet, and F12 waits in the forks job's `lacks` (bible/forks.json).
  lean: { reward: [3, 2, 1], shop: [2, 2, 1], missing: true },
  scalerPips: 2,
  stacking: "three",
  practice: "forms",
  opening: "six",
  // F15, the draw (2026-12-21, the owner asked for a fixed draw or a pick of three; hand.ts says each form): six cards on
  // turn one, two or three of them sources, then two a turn, and never without a source or a card to play. A source comes
  // every turn while the deck holds one, and a fight is about six turns long, so the button asks for six at most.
  draw: { form: "sure", perTurn: 2, shown: 3, sources: [2, 3], most: 6 },
  keepsPlace: "cost",
  foe: "hunt",
  // LN2068a: a flat figure a fight until the trunk's ranges by tier land (11.5's 10 to 20, 25 to 35, 95 to 105 are the
  // content to set then; the report lists them). The middle of each range stands in.
  catch: { normal: 15, elite: 30, boss: 100 },
  deedPays: 10,
  // Story 7.5: a little health 4, some 8; a little catch 15, some 30; a little healing 8 (fall-run's draft numbers).
  unknown: { littleHealth: 4, someHealth: 8, littleCatch: 15, someCatch: 30, littleHeal: 8 },
};

/** The fall's tuning in this game: the content's `tuning.mech.fall` over the defaults. */
export function fallTuning(game: Game): FallTuning {
  const own = (game.content.tuning as Partial<PelagicTuning>).mech?.fall as Partial<FallTuning> | undefined;
  return own === undefined ? FALL_TUNING : { ...FALL_TUNING, ...own };
}
