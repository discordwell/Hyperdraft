// The cage's numbers and switches at the draft numbers of docs/yard/beast/mechanic/synthesis.md (round 5: sections 2,
// 3, 8.4, 9, 16.5 and 17). A3, A4 and A6 set the game's numbers; these are the probe's. The pack states every key under
// `content.tuning.mech.cage`, so an override or a fork's arm reaches each by path; the module reads them through
// `cageTuning`, never from this constant. Owned by the T4 architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { BeastTuning, CageTuning } from "../types.ts";

export const CAGE_TUNING: CageTuning = {
  // 2026-12-12, LN7 (example, loose): "lock this guy in a cage for 100 days": A Hundred Days shuts the thing in the cage that pushes hardest in a cell of its own, whatever the bars, with a hundred days chalked on its door. Round 5 moved its condition from "a loose thing at half its nerve" to "in the cage" (run/changes.tsv).
  hundred: 100,
  // 2.6 and 19, decision 8: the harder arm; 1 a bar is Spare Key and fork door-price's second arm.
  doorPrice: 2,
  door: "held",
  cellBars: "every",
  hypeRule: "none",
  pushBps: 10000,
  left: "none",
  // sim.py `BITE`: round 4's bite, fork left's third arm.
  bite: { safe: 1, euclid: 1, keter: 2 },
  cornerBps: 5000,
  burstBps: 5000,
  panic: "on",
  bigLoud: 3,
  firstHandBlock: true,
  // 3.1, 3.2 and 8.4's trophies, at their draft numbers.
  tin: 3,
  bullhorn: 3,
  chalk: 3,
  ringLight: 1,
  pleaser: 2,
  spareKey: 1,
  popperLoud: 3,
  popperNth: 1,
};

/** The cage's tuning in this game: the content's `tuning.mech.cage` over the defaults. */
export function cageTuning(game: Game): CageTuning {
  const own = (game.content.tuning as Partial<BeastTuning>).mech?.cage as Partial<CageTuning> | undefined;
  return own === undefined ? CAGE_TUNING : { ...CAGE_TUNING, ...own };
}

const NTH = ["", "first", "second", "third"] as const;

/** Party Popper's rule as its words say it: "your first card of Loud 3 or more each turn draws a card" (T5 r8). */
export function popperRule(t: Pick<CageTuning, "popperLoud" | "popperNth">): string {
  const nth = NTH[t.popperNth] ?? `${t.popperNth}th`;
  return t.popperLoud <= 1 ? `your ${nth} loud card each turn draws a card` : `your ${nth} card of Loud ${t.popperLoud} or more each turn draws a card`;
}
