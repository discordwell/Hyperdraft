// SCP-7416 (2026-12-24): it knows every law there is and fines him for every card left in the hand as the turn ends, so the card that
// is better kept, the loud one with the cage full or the scare with nobody left to scare, has a price. The rule is Law's Left
// Hand's of 2026-12-22.

import type { Foe } from "./foe.ts";

/**
 * What each card he keeps costs him, always: a Cornered one cut for 5 under a sentence that said 2 (2026-12-22). Counted then
 * on the boards of real Hard runs: it cost a player who minds it 1 to 2 health a room, and one who does not 7 more.
 */
export const FINE = { regular: 1, hard: 2 } as const;
export const fineOf = (hard: boolean): number => (hard ? FINE.hard : FINE.regular);

/** Loose as the turn ends, it takes its price for each card left in his hand, last of all it is done, just before the door is judged. */
export const priceOfKept: Pick<Foe, "last"> = {
  // Regression (a fresh player, 2026-12-22): he cut from inside the cage, so on the turn the door shut on the last of them
  // END TURN showed a won fight and he lost 4 health.
  last: (x) => {
    const left = x.port.hand().flatMap((card) => (card.junk === true ? [] : [card.uid]));
    if (left.length === 0) return;
    x.sign("cuts", { cards: left }, fineOf(x.hard));
    x.strikeFlat(left.length * fineOf(x.hard));
  },
};

export const grub: Foe = {
  about: "It knows 28,031 sets of laws by heart and has never broken one. You just did.",
  says: (hard) => `While it's loose as your turn ends, it hits you for ${fineOf(hard)} for each card left in your hand.`,
  more: [
    "In the cage it lets you keep what you like, whether the door shuts or the cage bursts.",
    "It counts last, just before the door is judged, so whatever runs it in as your turn ends saves you the lot.",
    "Each of them hits you for every card. Block stops it.",
    "A card nobody can play, like Buffering, doesn't count. One with nothing left to aim at does.",
    "It's always that much: getting out doesn't make it harder, and Starstruck doesn't make it softer.",
  ],
  ...priceOfKept,
};
