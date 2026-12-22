// Abe Sorkin has everything come out of his window: relics in place of cards.

import type { Witness } from "./witness.ts";

export const SORKIN: Witness = {
  name: "Abe Sorkin",
  called: "Mr. Sorkin",
  face: "bust/sorkin",
  says: "Everything he had came out of my window.",
  last: "He never came back for the watch.",
  deal: {
    name: "Abe Sorkin",
    face: "You start with three relics, and every case pays another. No case pays a card.",
    sets: {},
    rules: { startRelics: 3, casePays: { what: "relic", gold: 40 } },
  },
};
