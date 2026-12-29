// Whom Augie asks for a kind of card (core run/informant.ts): Opal Finch, who sits nights at the switchboard of Harrow
// Telephone and hears every call in the city. He picks up the telephone on his desk. She knows who can do what, and says
// nothing of what goes with what (the owner, 2026-12-28, BRIEF 5.237: combos "where you kind of have to figure it out"):
// a word is one the cards print, and what comes are cards that print it. Hunch is not among them: only five cards say it,
// and a call for them would lay out the one that is wanted nearly every time.

import type { Informant } from "@yard/core";

/** A word that stands on the cards in one form. */
const word = (id: string, says: string): Informant["words"][number] => ({ id, word: says, forms: [says] });

export const informant: Informant = {
  name: "Opal Finch",
  by: "bust/opal_finch",
  at: "bg/case/the_night_exchange",
  says: { comes: "What are you after, hon?", named: "{word}? That's {price}, hon. The next one's {next}.", short: "That's {price}, hon. You're {short} short." },
  words: [
    word("bleeding", "Bleeding"),
    word("drink", "Drink"),
    word("paired", "Paired"),
    word("grit", "Grit"),
    { id: "scry", word: "Scry", forms: ["Scry", "scry", "scries"] },
    word("exposed", "Exposed"),
    word("shaken", "Shaken"),
    word("exhaust", "Exhaust"),
    word("block", "Block"),
  ],
  price: { base: 75, step: 25 },
  odds: { common: 3, uncommon: 2, rare: 1 },
};
