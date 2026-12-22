// The Kennel Dog (2026-12-22): it barks along with his noise, so every loud card of his is louder while it is about.

import type { Foe, FoeSelf } from "./foe.ts";

/** What each dog adds to a loud card. */
const BARK = { regular: 1, hard: 2 } as const;
const bark = (hard: boolean): number => (hard ? BARK.hard : BARK.regular);
/** The dogs not yet shut in, loose or in the cage. */
const dogs = ({ s, me }: Pick<FoeSelf, "s" | "me">): number => Object.values(s.foes ?? {}).filter((f) => f.ask === me.ask).length;

export const kennelDog: Foe = {
  says: (hard) => `It barks along: every card of yours with a Loud number is ${bark(hard)} louder.`,
  more: [
    "Each Kennel Dog not yet shut in adds its own, in the cage as well as loose.",
    "A quiet card stays quiet, and so does a loud one that something has hushed.",
    "The barking comes before Louder!, which doubles it with the rest.",
  ],
  at: {
    loud: (x, { n }) => (n > 0 ? n + bark(x.hard) : 0),
    // Said once for all of them, by the front one, and only of a card they were heard on.
    afterNoise: (x, { card, n }) => {
      if (x.nth === 0 && n > 0 && card !== null) x.sign("barks", { card: card.uid }, dogs(x) * bark(x.hard));
    },
  },
};
