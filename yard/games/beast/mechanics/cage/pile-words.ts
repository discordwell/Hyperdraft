// What a pile of his cards says: behind its hover on the page (client/fight.tsx), and beside the cards played this turn in the
// text game (tells.ts).

import type { Game } from "../../../../packages/core/src/index.ts";
import { eatsPorridge, holdsOne, holdsWholeDeck } from "./deals.ts";
import type { SignWords } from "./words.ts";

/** A pile's words behind its hover (2.2: five a turn, no energy; a card played stays out until the turn ends). */
export const PILE_TIPS = {
  // Regression (a reader, 2026-12-25): one counted on the cards he had just played to come up again.
  draw: { title: "Draw pile", line: "You draw five each turn. If it runs out, the cards you played this turn aren't shuffled in." },
  discard: { title: "Discard pile", line: "It's shuffled into a new draw pile when that runs out." },
  played: { title: "Cards played this turn", line: "They go to the discard pile as your turn ends." },
  exhausted: { title: "Used up", line: "Cards used up this fight. They come back for the next one." },
  box: { title: "In the box", line: "They come back as your next turn starts, besides your five." },
} as const;

/** Said beside the cards played this turn where the discard pile's number has them in it already, as core counts it and the page does not (client/table.tsx `presentedHand`). */
export const COUNTED_THERE = "Discard counts them already.";

/**
 * What the tray beside his hand says, which Mr. Deeds holds while he has the bell, `by` its name (client/deeds.tsx; BRIEF 5.182,
 * 2026-12-25). `lies`: a card is on it. `own`: he lays his hand himself, as everywhere but where SCP-106 is.
 */
export function trayTip(by: string, lies: boolean, own: boolean): SignWords {
  if (!lies) return { title: by, line: "A card here stays in your hand as the turn ends." };
  return { title: by, line: `Stays in your hand as the turn ends.${own ? " Drag another card here to keep that one." : ""}` };
}

/** A pile's words in this run (mechanics/cage/deals.ts): a deal that changes when a pile's cards come back says so here. */
export function pileTip(pile: keyof typeof PILE_TIPS, g: Game): SignWords {
  const words = PILE_TIPS[pile];
  if (pile === "discard" && holdsWholeDeck(g)) return { ...words, line: "What you have played. It comes back once nothing you hold can be played." };
  if (pile === "draw" && holdsOne(g)) return { ...words, line: "Cards still to come up. The next one does as you play the card you hold." };
  if (pile === "exhausted" && eatsPorridge(g)) return { ...words, line: "Cards used up this fight. The ones you played are out of your deck for good." };
  return words;
}
