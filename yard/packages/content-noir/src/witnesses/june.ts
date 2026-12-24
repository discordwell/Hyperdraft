// June Lacey of the Ledger prints the last twelve days and no others.

import type { Witness } from "./witness.ts";

// Four pages of twelve, so a deck is seen coming, and not twenty pages of three.
const OPENS = { act: 3, gold: 250, cards: { pages: 4, shows: 12, picks: 5 }, relics: { shows: 10, picks: 5 }, bossRelics: { shows: 6, picks: 2 } } as const;

export const JUNE: Witness = {
  name: "June Lacey",
  called: "Miss Lacey",
  face: "bust/june",
  says: "My readers only want the end.",
  last: "Page one. They spelled your name wrong.",
  exactly: `You have ${OPENS.gold} gold. ${OPENS.cards.pages} pages of ${OPENS.cards.shows} cards come first, and you take ${OPENS.cards.picks} from each. Then you take ${OPENS.relics.picks} relics of ${OPENS.relics.shows}, and up to ${OPENS.bossRelics.picks} boss relics of ${OPENS.bossRelics.shows}. The Hangover comes with you.`,
  deal: {
    name: "June Lacey",
    face: "You start in Act 3 with no deck. Pick twenty cards, five relics and two boss relics.",
    sets: {},
    rules: { opens: OPENS },
  },
};
