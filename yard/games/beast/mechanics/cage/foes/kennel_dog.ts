// The Kennel Dog (2026-12-22): it barks along with his noise, so everything that hears him takes more of it while it is about.

import type { Foe, FoeSelf } from "./foe.ts";

/** What each dog adds to what a noise does to each thing that hears it. */
const BARK = { regular: 1, hard: 2 } as const;
const bark = (hard: boolean): number => (hard ? BARK.hard : BARK.regular);
/** The dogs not yet shut in, loose or in the cage. */
const dogs = ({ s, me }: Pick<FoeSelf, "s" | "me">): number => Object.values(s.foes ?? {}).filter((f) => f.ask === me.ask).length;

export const kennelDog: Foe = {
  says: (hard) => `It barks along: every noise of yours lands ${bark(hard)} harder on everything that hears it.`,
  more: [
    "Each Kennel Dog not yet shut in adds its own, in the cage as well as loose.",
    // 2026-12-22, the foes' critic: added to the card's Loud, it made every small noise a big one, and a loud deck won on turn 1.
    "Your card's own Loud number stays as it is, so whatever counts loud cards or a big noise doesn't count the barking.",
    "Louder! and Spooked don't double the barking. A quiet card gets none.",
  ],
  at: {
    hears: (x, { n }) => (n > 0 ? n + bark(x.hard) : 0),
    // Said once for all of them, by the front one.
    afterNoise: (x, { card, landed, heard }) => {
      if (x.nth === 0 && landed > 0 && card !== null) x.sign("barks", { card: card.uid }, dogs(x) * bark(x.hard), heard);
    },
  },
};
