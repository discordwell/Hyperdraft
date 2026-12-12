// The pen's numbers and switches at the draft numbers of docs/yard/beast/mechanic/synthesis.md (sections 2, 4, 14.4,
// 15, 22). A3, A4 and A6 set the game's numbers; these are the probe's. The pack states every key under
// `content.tuning.mech.pen`, so an override or a variant file reaches each by path; the module reads them through
// `penTuning`, never from this constant. Shaken's quarter is core's `Tuning.shakenBps` (7500), which the pack states.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { BeastTuning, PenTuning } from "../types.ts";

export const PEN_TUNING: PenTuning = {
  rattle: { safe: 1, euclid: 2, keter: 4 },
  scarecrow: 1,
  // 2026-12-10, LN7 (example, loose): "you know what happens if I lock this guy in a cage for 100 days": a door with a hundred days on it locks by itself.
  hundred: 100,
  hundredDays: "as-given",
  countUpEvery: 10,
  // Fork burst, moved from "stays" to "half" (T7 r4, 2026-12-12; LN152 to LN156, the owner's soft lock in The Tenant).
  // T5 r1 closed it on stays on a reference player that over-frightens in 0.14% of fights; a person does it on turn one,
  // since the card that builds the pen frightens. Under stays a thing past its nerve kept its Fright and panic through
  // the burst, ran back in at every press and pushed past every bar one hand raises, while each Loud bars card frightened
  // it more: the owner's moth pushed 9, 10, 11 and 16 against hands of 8 bars. Read on that fight replayed from its start
  // (scratch read/arms-2.log): a player that plays every Loud card it holds lost it under stays (5 bursts, each a thing
  // back in from Fright already landed, 68 health) and under "spent" (8 such bursts, 68), and won it under half (3
  // bursts, none from Fright already landed, 5 health); the reference player after the owner's own first turn burst 4
  // times under stays and once under half. Under half a burst costs the bars and one riled hit, and a thing out of the
  // pen must be frightened again before it runs back in, so no burst follows from Fright already landed.
  burst: "half",
  shakenAt: 5000,
  hand: "half",
  handLeast: 5,
  panic: "on",
  prize: "not-pushed",
  pot: "taken",
  days: "held",
  megaphone: "aimed",
  hidden: "found-by-aim",
  strainBps: 10000,
  firstHandBlock: true,
  // The multiplication of section 6: a guard shut in leaves 5 days. The others are this seat's drafts (A6 sets them).
  tallyStick: { safe: 3, euclid: 5, keter: 8 },
  // Indoor Voice (7.3): "his first card each turn is quiet; his last is one louder".
  indoorLast: 1,
  openBars: "stand",
};

/** The pen's tuning in this game: the content's `tuning.mech.pen` over the defaults. */
export function penTuning(game: Game): PenTuning {
  const own = (game.content.tuning as Partial<BeastTuning>).mech?.pen as Partial<PenTuning> | undefined;
  return own === undefined ? PEN_TUNING : { ...PEN_TUNING, ...own };
}
