// What the hard setting does, said from the pack's own economy on the new-run page's HARD (game.ts `GameWords.hard`;
// ask T7-hard-healing: the shell said "less healing" for a game whose rests heal the same on both difficulties). The
// template's line, with where the healing is less said exactly (beast heals after a boss alone, and less on Hard), and
// the hard setting's junk card, which core puts in every Hard deck (run/new-run.ts, `content.hardJunk`; ask
// T7-junk-words) and a player choosing the setting would want to know of.

import type { Economy } from "../../../packages/core/src/index.ts";

/** What Hard does, in a line of its own on the page a run begins on, whichever setting is picked (as asked, 2026-12-23). */
export const ON_HARD = "On Hard, more come in, they hit harder, and one card in your deck can't be played.";

export function hardLine(e: Pick<Economy, "healAfterCase" | "bossHealMissing">): string {
  const afterFight = e.healAfterCase.hard < e.healAfterCase.regular;
  const afterBoss = e.bossHealMissing.hard < e.bossHealMissing.regular;
  const healing = afterFight ? "less healing after a fight" : afterBoss ? "less healing after a boss" : null;
  return healing === null ? "Harder fights, and a card in your deck that can't be played." : `Harder fights, ${healing}, and a card in your deck that can't be played.`;
}
