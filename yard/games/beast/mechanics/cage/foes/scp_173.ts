// SCP-173 (2026-12-25, the owner's rule, BRIEF 5.162): it hits "like an absolute truck", but only "if you don't play a card
// targeting him for 3 turns in a row. End turn also acts as a reset", read as three cards. So it never hurts one who keeps an
// eye on it, and every third card of his hand is spent on that, which the others in the room would like as well. Until then
// the last card of a turn had to be aimed at it, or it made its next move, for 14 and then for 6.

import type { CagePort } from "../../types.ts";
import type { ActNo, Foe } from "./foe.ts";

/** What it does at its own turn: nothing. */
export const STANDS = "Stand in the Light";
/** How many cards in a row that are not aimed at it he may play before the next one moves it: the third does. */
export const LETS = 2;
/** What it hits for as it moves, by the act it is met in, on Regular and on Hard alike (40 is the owner's, 2026-12-25). */
const SNAPS: Readonly<Record<ActNo, number>> = { 1: 40, 2: 50, 3: 60 };
/** The same as it would land now, before Block. */
export const snapOf = (port: Pick<CagePort, "lands">, uid: number, act: ActNo): number => port.lands(uid, SNAPS[act], "as it says");

export const scp173: Foe = {
  says: (_hard, act) => `Play three cards in a row without one aimed at it, and it moves: ${SNAPS[act]}.`,
  more: [
    "Its eye shows how many cards it still lets pass. A card aimed at it starts the count again, and so does the end of your turn.",
    "It moves once the third card is done, so that card's Block helps, and it doesn't move if the card sends it into the cage.",
    "Only a card you aim at it counts as looking. Last One In, a trophy, a door and a card's Loud don't.",
    "It does nothing on its own turn, and counts nothing in the cage.",
    "Take its move with a prize, and it stands still for the rest of the turn.",
    "It stands a step nearer each time it has moved.",
  ],
  enters: (x) => void (x.me.lets = LETS),
  // It is loose again: it begins anew.
  falls: (x) => void (x.me.lets = LETS),
  at: { turnEnd: (x) => void (x.me.lets = LETS) },
  done: (x, { card, at }) => {
    if (card === null || x.inside || x.move === null) return;
    const lets = at === x.uid ? LETS : (x.me.lets ?? LETS) - 1;
    x.me.lets = lets < 0 ? LETS : lets;
    if (lets >= 0) return;
    x.me.steps = (x.me.steps ?? 0) + 1;
    const n = snapOf(x.port, x.uid, x.act);
    x.sign("snaps", { thing: x.uid }, n);
    x.strikeFlat(n);
  },
};
