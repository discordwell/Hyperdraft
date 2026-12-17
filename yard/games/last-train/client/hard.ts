// What the hard setting does, said from the pack's own economy on the new-run page's HARD (game.ts `GameWords.hard`;
// ask T7-hard-healing: the shell said "less healing" for a game whose rests heal the same on both difficulties), and
// the card it puts in the deck, by the pack's `hardJunk`. Regression (T7 r1 p1, looker-rules 7, B5.29-page-says): HARD
// said nothing of the Ear Tag, and a Hard deck holds 11 cards to Regular's 10.

import type { Economy } from "../../../packages/core/src/index.ts";

export function hardLine(e: Pick<Economy, "healAfterCase" | "bossHealMissing">, junk: string | null = null): string {
  const less = e.healAfterCase.hard < e.healAfterCase.regular || e.bossHealMissing.hard < e.bossHealMissing.regular;
  const parts = ["Harder fights", ...(less ? ["less healing after them"] : []), ...(junk === null ? [] : [`${/^[aeiou]/i.test(junk) ? "an" : "a"} ${junk} in your deck`])];
  return `${parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")}, and ${parts.at(-1)}`}.`;
}
