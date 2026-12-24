// Law's Left Hand (2026-12-22, a marksman since 2026-12-24): he shoots for every card left in the hand as the turn ends, so the card that is better kept, the
// loud one with the cage full or the scare with nobody left to scare, has a price. He had cut for a card out of
// alphabetical order, and the page laid the hand from A to Z, so nobody had anything to decide.

import type { Foe } from "./foe.ts";

/**
 * What each cut hits for, always: a Cornered one cut for 5 under a sentence that said 2 (2026-12-22). Counted on the
 * boards of real Hard runs, with his own hits brought down for it (content/act2/things.ts): in Overtime and the Filing
 * Room it costs a player who minds it 1 to 2 health more than the rule before it did, and one who does not 7 more.
 */
const CUT = { regular: 1, hard: 2 } as const;
const cut = (hard: boolean): number => (hard ? CUT.hard : CUT.regular);

export const clerk: Foe = {
  says: (hard) => `While he's loose as your turn ends, he shoots you for ${cut(hard)} for each card left in your hand.`,
  more: [
    "In the cage he shoots at nothing, whether the door shuts or the cage bursts.",
    "He shoots last, just before the door is judged, so a noise a Sound Man plays back can still run him in first.",
    "Each of them shoots for every card. Block stops it.",
    "A card nobody can play, like Buffering, doesn't count. One with nothing left to aim at does.",
    "It's always that much: getting out doesn't make a shot harder, and Starstruck doesn't make it softer.",
  ],
  // Regression (a fresh player, 2026-12-22): he cut from inside the cage, so on the turn the door shut on the last of them
  // END TURN showed a won fight and he lost 4 health.
  last: (x) => {
    const left = x.port.hand().flatMap((card) => (card.junk === true ? [] : [card.uid]));
    if (left.length === 0) return;
    x.sign("cuts", { cards: left }, cut(x.hard));
    x.strikeFlat(left.length * cut(x.hard));
  },
};
