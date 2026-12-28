// What the hard setting does, said from the pack's own economy on whatever starts a run on Hard (game.ts `GameWords.hard`;
// ask T7-hard-healing: the shell said "less healing" for a game whose rests heal the same on both difficulties), and that
// it puts a card in the deck, the pack's `hardJunk`. Regression (T7 r1 p1, looker-rules 7, B5.29-page-says): HARD said
// nothing of the Ear Tag, and a Hard deck holds 11 cards to Regular's 10. It says what the card does and not its name: "an
// Ear Tag card" read as a gift to somebody who had never met one (a stranger's look, 2026-12-24).

import type { Difficulty, Economy } from "../../../packages/core/src/index.ts";

/** What a won fight heals, and what the way from one act to the next does, on her setting. */
export const healsAfterFight = (e: Economy, on: Difficulty): string => `Daisy heals ${e.healAfterCase[on]} after each fight`;
export const healsBetweenActs = (e: Economy, on: Difficulty): string => `Daisy heals ${e.bossHealMissing[on] === 10000 ? "all" : `${e.bossHealMissing[on] / 100}% of`} the health she has lost`;

export function hardLine(e: Pick<Economy, "healAfterCase" | "bossHealMissing">, junk: boolean): string {
  const less = e.healAfterCase.hard < e.healAfterCase.regular || e.bossHealMissing.hard < e.bossHealMissing.regular;
  const does = ["Harder fights", ...(less ? ["less healing"] : []), ...(junk ? ["a card in your deck that does nothing"] : [])];
  return `${does.length < 3 ? does.join(" and ") : `${does.slice(0, -1).join(", ")}, and ${does.at(-1)}`}.`;
}
