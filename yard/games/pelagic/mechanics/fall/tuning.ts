// The fall's numbers (the rules: docs/yard/pelagic/anew/rules.md). The pack states `FALL_TUNING` in
// `content.tuning.mech.fall`, so an override reaches every number here by path (`tuning.mech.fall.<key>`).

import type { Game } from "../../../../packages/core/src/index.ts";
import type { FallTuning, PelagicTuning } from "../types.ts";

export const FALL_TUNING: FallTuning = {
  floor: 6,
  // Six on turn one, that turn's draw in it; eight kept as a turn ends, seven from Act 3.
  hand: { limit: 8, late: 7, lateAct: 3, opening: 6 },
  // Three a turn after it, so that turns 3 to 5 hold a choice and not one card and its cost (2026-12-23); and two or three
  // sources among the first six.
  draw: { perTurn: 3, sources: [2, 3] },
  // Six, and seven from the twelfth card on.
  sources: { few: 6, more: 7, from: 12 },
  // Two on turn 1, so that her first two turns hold a choice and not one source and the cheapest fish (2026-12-23).
  lays: { first: 2, later: 1 },
  eat: 2,
  deathMost: 3,
  vent: 3,
  through: [1, 2, 3],
  threads: 2,
  guests: 2,
  young: 1,
  ink: { ghost: 3, kin: 3, hunter: 1 },
  least: [10, 12, 14],
  stones: [0, 1, 2],
  // She owns every card she takes and chooses which go down (client/deck.tsx); so a pass pays and the shop sells practice.
  collection: true,
  pass: { heal: 4, catch: 15 },
  // `other`: the half of a pair a run is without. At 12 a hard fight shows it one time in three, a shop two in five, a page one in ten.
  offers: { of: 3, again: 50, bristlemouth: 6, other: 12 },
  pairs: [],
  practice: { price: 75, more: 25 },
  catch: { normal: 15, elite: 30, boss: 100 },
  deedPays: 10,
  likes: { rise: 0 },
  rise: 1,
  unknown: { littleHealth: 4, someHealth: 8, littleCatch: 15, someCatch: 30, littleHeal: 8 },
};

/** The fall's tuning in this game: the content's `tuning.mech.fall` over the defaults. */
export function fallTuning(game: Game): FallTuning {
  const own = (game.content.tuning as Partial<PelagicTuning>).mech?.fall as Partial<FallTuning> | undefined;
  return own === undefined ? FALL_TUNING : { ...FALL_TUNING, ...own };
}
