// What the hard setting does, said from the pack's own economy by the title's Hard (game.ts `GameWords.hard`;
// ask T7-hard-healing: the shell said "less healing" for a game whose rests heal the same on both difficulties).

import type { Economy } from "../../../packages/core/src/index.ts";

export function hardLine(e: Pick<Economy, "healAfterCase" | "bossHealMissing">): string {
  const less = e.healAfterCase.hard < e.healAfterCase.regular || e.bossHealMissing.hard < e.bossHealMissing.regular;
  return less ? "Harder fights, and you get less health back after them." : "Harder fights.";
}
