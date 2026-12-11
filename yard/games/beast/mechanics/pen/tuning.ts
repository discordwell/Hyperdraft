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
  // Fork burst, closed on "stays" by T5 r1 (bible/forks.json `settled`): read again with the mended reference player, the
  // three arms' gaps were 2.25, 2.33 and 2.32, flat, and stays, the widest with bursts twice running in 0.14% of
  // fights, is the larger swing: a burst costs the bars and a riled hit, never the turns of Fright already landed.
  burst: "stays",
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
