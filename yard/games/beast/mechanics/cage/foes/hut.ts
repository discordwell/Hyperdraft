// SCP-3168 (2026-12-24): houses that eat building material. In the cage they are at his bars with every card, so the card
// that breaks them wants to be his last.

import type { Foe } from "./foe.ts";

/** The bars one of them eats at a card. */
const BITE = 1;

export const hut: Foe = {
  about: "A house that hatched from a hen's egg. It eats feed and building material through its front door.",
  says: () => "In the cage it eats a bar with each card you play.",
  more: [
    "The card that runs it in costs no bar. Every card after that does, whatever the card is.",
    "Each one in the cage eats a bar of its own, so three of them eat three.",
    "It eats once the card is done, so bars that card puts up can be eaten too.",
    "Loose it eats nothing.",
  ],
  done: (x, { card, in: was }) => {
    if (card === null || !x.inside || !was.includes(x.uid)) return;
    const took = x.kit.cutBars(BITE);
    if (took > 0) x.sign("eatsBar", { bars: x.s.bars }, took);
  },
};
