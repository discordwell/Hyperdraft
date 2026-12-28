// SCP-079, the Old AI (2026-12-22): the SCP Wiki's computer from 1978 has hardly any memory, and this one's is three cards.
// It stands alone from turn two for as long as the fight lasts, and a player found that every card was free, he played his
// whole hand and little he chose mattered. Counted on the turns it stood alone, each hand played at it in ten random orders
// and the best one found: 15 orders of a hundred gave it less Fright than the best, 1 less of 35 on the whole. Now the count
// goes on from turn to turn, so each hand asks which of its cards fall between and which on the fourth: 84 of a hundred,
// and 22 less of 67. It had broken his bars with its hits before, which asked nothing of the hand.

import type { Foe } from "./foe.ts";

/** The cards its memory holds: its screen has a place for each (client/skin/big/scp_079.ts). */
export const MEMORY = 3;
/** How many times over the card that is one too many frightens it. At twice, minding its memory saved 1 to 3 health in the room over never looking at it; at three times it saves 6 (2026-12-22). */
export const TIMES = 3;

export const scp079: Foe = {
  // A reader, 2026-12-25: it stood on it in the cage too, where it counts none, and a card was saved for it. And it said nothing of the Loud.
  // A player, 2026-12-28: with "its Fright and Loud land three times over" he looked for the Loud three times on the others, and it is SCP-079 alone that takes it so.
  says: () => "While it's loose, every fourth card you play is one too many: it frightens SCP-079 three times over, its Loud too. Others take it once.",
  more: [
    "Its screen shows the cards in its memory, three at most, and it keeps them from turn to turn. The fourth wipes them, and the count starts again.",
    "That is all the Fright of the card itself, its Loud too, and twice as much again. Chills the card sets off land once. What comes again stops as it breaks, so it brings no extra push.",
    "A fourth card that gives it no Fright wipes its memory all the same.",
    "It counts every card you play while it is loose, and none while it is in the cage.",
  ],
  enters: (x) => {
    x.me.memory = 0;
  },
  done: (x, { card, given }) => {
    if (card === null || x.inside) return;
    const held = x.me.memory ?? 0;
    if (held < MEMORY) {
      x.me.memory = held + 1;
      return;
    }
    x.me.memory = 0;
    const again = Math.min((TIMES - 1) * (given[x.uid] ?? 0), x.th.left);
    if (again <= 0) return;
    x.sign("overflows", { thing: x.uid }, again);
    x.kit.frighten(x.uid, again);
    x.kit.runIn();
  },
};
