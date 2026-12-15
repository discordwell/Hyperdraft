// A card says itself in the words a card holds (ask delve T7-card-words-budget; WORDS.md rule 6, "Budget the screen,
// never the sentence": a card's face is a screen with room for so much; BRIEF 5.21, the owner on the first game's text,
// "you added a whole bunch of claudeslop text as well"). Every card the game can deal, at every tier a run reaches, is
// read as a player reads it (core text `cardTextAt`: a module's words for the card, else the chassis's from its face),
// and its words are counted against `cards.words` (targets.ts), the line between the cards the owner accepted and the
// longest a looker found too long. Delve's long cards grew from about 50 words to 140 between its slice's rounds while
// no check counted them.
//
// What it cannot see: whether a card under the line says what it does plainly (the text's own checks and the cold read),
// and a card's words drawn on a screen beside the card's text (`screen.words-at-rest-fight` counts the screen).

import type { Check, Fault, Game, Verdict } from "../types.ts";
import { TARGETS } from "../../targets.ts";

const ROW = "B5.21-card-words";

/** The words a player reads in a text: runs with a letter or a digit. */
export const wordCount = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Every card the game can deal at every tier a run reaches, with the words a player reads on it. */
export async function cardWords(game: Game): Promise<{ readonly card: string; readonly tier: number; readonly words: number }[]> {
  const { cardTextAt } = await import("../../../packages/core/src/index.ts");
  const top = game.content.tuning.topTier ?? 1;
  const read: { readonly card: string; readonly tier: number; readonly words: number }[] = [];
  for (const def of Object.values(game.content.cards))
    for (let tier = game.content.tuning.starterTier ?? 0; tier <= top; tier++) read.push({ card: def.id, tier, words: wordCount(cardTextAt({ game, combat: null }, def, tier)) });
  return read;
}

const check: Check = {
  id: "content.card-words",
  rows: [ROW],
  level: "data",
  cls: "band",
  holds: { stage: false, why: "card words past the count; they read" },
  target: "cards.words",
  stages: ["T4", "T5", "T7", "A3", "F1"],
  plants: ["content.card-words-long"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const line = TARGETS["cards.words"].value;
    const top = game.content.tuning.topTier ?? 1;
    const read = await cardWords(game);
    const over = read.filter((r) => r.words > line).sort((a, b) => b.words - a.words);
    const name = (id: string) => game.content.cards[id as keyof typeof game.content.cards]?.name ?? id;
    const faults: Fault[] = [];
    for (const card of [...new Set(over.map((o) => o.card))]) {
      const mine = over.filter((o) => o.card === card);
      faults.push({
        code: "content.card-words",
        path: `content cards.${card}`,
        message: `${name(card)} says itself in ${mine[0]!.words} words at tier ${mine[0]!.tier}${mine.length > 1 ? ` (${mine.length} of its tiers over)` : ""}, over the ${line} a card holds`,
        row: ROW,
        fix: "say what the card does in fewer words: its numbers and its one rule, in plain sentences; a rule every card of its kind follows belongs in the rules and the keyword's tooltip, not on the card",
      });
    }
    const most = read.reduce((m, r) => Math.max(m, r.words), 0);
    return {
      check: check.id,
      state: read.length === 0 ? "fail" : faults.length > 0 ? "fail" : "pass",
      value: most,
      examined: read.length,
      stamp: { ...ctx.stamp, player: "none", difficulty: "both", acts: "1-3", seeds: "none" },
      faults,
      evidence: `${read.length} card faces read (every card at tiers ${game.content.tuning.starterTier ?? 0} to ${top}); the longest ${most} words; ${over.length} over ${line}`,
    };
  },
};

export default check;
