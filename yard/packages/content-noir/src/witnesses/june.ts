// June Lacey of the Ledger prints the last twelve days and no others.

import { WITNESS_NAMES } from "./names.ts";
import type { Witness } from "./witness.ts";

// Four pages of twelve, so a deck is seen coming, and not twenty pages of three. Twenty cards of your own choosing are a
// better deck than a run comes to Act 3 with, so what is short is everything beside it.
const OPENS = { act: 3, gold: 100, cards: { pages: 4, shows: 12, picks: 5 }, relics: { shows: 10, picks: 3 }, bossRelics: { shows: 6, picks: 1 } } as const;

export const JUNE: Witness = {
  name: WITNESS_NAMES.june,
  called: "Miss Lacey",
  face: "bust/june",
  exactly: `You have $${OPENS.gold}. ${OPENS.cards.pages} pages of ${OPENS.cards.shows} cards come first, and you take ${OPENS.cards.picks} from each. Then you take ${OPENS.relics.picks} relics of ${OPENS.relics.shows}, and one boss relic of ${OPENS.bossRelics.shows} or none. The Hangover comes with you.`,
  deal: {
    name: WITNESS_NAMES.june,
    face: "You start in Act 3 with no deck. Pick twenty cards, three relics and a boss relic.",
    sets: {},
    rules: { opens: OPENS },
  },
};
