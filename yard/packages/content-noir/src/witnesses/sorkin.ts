// Abe Sorkin has everything come out of his window: relics in place of cards.

import type { Witness } from "./witness.ts";

const GOLD = 40;

export const SORKIN: Witness = {
  name: "Abe Sorkin",
  called: "Mr. Sorkin",
  face: "bust/sorkin",
  exactly: `An ordinary case lays out two relics, and you take one or neither. Hard cases and bosses pay their own as always. A card somebody promised you comes as $${GOLD}. The shop still sells cards.`,
  deal: {
    name: "Abe Sorkin",
    face: "You start with three relics, and every case pays another. No case pays a card.",
    sets: {},
    rules: { startRelics: 3, casePays: { what: "relic", gold: GOLD } },
  },
};
