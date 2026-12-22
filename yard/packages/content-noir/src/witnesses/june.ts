// June Lacey of the Ledger prints the last twelve days and no others.

import type { Witness } from "./witness.ts";

export const JUNE: Witness = {
  name: "June Lacey",
  called: "Miss Lacey",
  face: "bust/june",
  says: "My readers only want the end.",
  last: "Page one. They spelled your name wrong.",
  deal: {
    name: "June Lacey",
    face: "You start in Act 3 with no deck. Pick twenty cards, five relics and two boss relics.",
    sets: {},
    // Four pages of twelve, so a deck is seen coming, and not twenty pages of three.
    rules: { opens: { act: 3, gold: 250, cards: { pages: 4, shows: 12, picks: 5 }, relics: { shows: 10, picks: 5 }, bossRelics: { shows: 6, picks: 2 } } },
  },
};
