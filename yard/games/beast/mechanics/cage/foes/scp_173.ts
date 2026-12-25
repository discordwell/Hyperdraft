// SCP-173 (2026-12-25, the owner's rule, BRIEF 5.162): it hits "like an absolute truck", but only "if you don't play a card
// targeting him for 3 turns in a row. End turn also acts as a reset", read as three cards. So it never hurts one who keeps an
// eye on it, and every third card of his hand is spent on that, which the others in the room would like as well. Until then
// the last card of a turn had to be aimed at it, or it made its next move, for 14 and then for 6.

import type { CagePort, FoeState, Trophies } from "../../types.ts";
import type { Foe } from "./foe.ts";

/** What it does at its own turn: nothing. */
export const STANDS = "Stand in the Light";
/** How many cards in a row that are not aimed at it he may play before the next one moves it: the third does. */
const LETS = 2;
/**
 * How many more while he carries The Eye Pods, who never blink and look at it for him (BRIEF 5.164, 2026-12-25: what is true
 * of a thing in the lore is true of it in the rules, "without shoving it in the player's face"): only the wiki says why.
 */
const PODS = 1;
const IN_WORDS: Readonly<Record<number, string>> = { 3: "three", 4: "four" };
/** The same for the wiki, on its page and on theirs. */
export const PODS_SAY = `The Eye Pods never blink. While you carry them, SCP-173 lets ${IN_WORDS[LETS + PODS]} cards pass that aren't aimed at it, and the next one moves it.`;
/** How many it lets pass in this fight, counted from the start. */
export const letsOf = (me: Pick<FoeState, "most">): number => me.most ?? LETS;
const mostWith = (r: Trophies): number => LETS + (r.clipboard ? PODS : 0);
/** What it hits for as it moves, in every act, on Regular and on Hard alike (40 is the owner's, 2026-12-25: "it's fine to have him stay the same stats and damage-wise"). */
const SNAPS = 40;
/** The same as it would land now, before Block. */
export const snapOf = (port: Pick<CagePort, "lands">, uid: number): number => port.lands(uid, SNAPS, "as it says");
const rule = (lets: number): string => `Play ${IN_WORDS[lets + 1]} cards in a row without one aimed at it, and it hits you for ${SNAPS}.`;

export const scp173: Foe = {
  says: () => rule(LETS),
  stands: (me) => (letsOf(me) === LETS ? null : rule(letsOf(me))),
  more: [
    "Its eye shows how many cards it still lets pass. A card aimed at it starts the count again, and so does the end of your turn.",
    "It moves once the card is done, so that card's Block helps, and it doesn't move if the card sends it into the cage.",
    "Only a card you aim at it counts as looking. Last One In, a trophy, a door and a card's Loud don't.",
    "It does nothing on its own turn, and counts nothing in the cage.",
    "Take its move with a prize, and it stands still for the rest of the turn.",
    "It stands a step nearer each time it has moved.",
    PODS_SAY,
  ],
  enters: (x) => void Object.assign(x.me, { most: mostWith(x.ctx.r), lets: mostWith(x.ctx.r) }),
  // It is loose again: it begins anew.
  falls: (x) => void (x.me.lets = letsOf(x.me)),
  at: { turnEnd: (x) => void (x.me.lets = letsOf(x.me)) },
  done: (x, { card, at }) => {
    if (card === null || x.inside || x.move === null) return;
    const most = letsOf(x.me), lets = at === x.uid ? most : (x.me.lets ?? most) - 1;
    x.me.lets = lets < 0 ? most : lets;
    if (lets >= 0) return;
    x.me.steps = (x.me.steps ?? 0) + 1;
    const n = snapOf(x.port, x.uid);
    x.sign("snaps", { thing: x.uid }, n);
    x.strikeFlat(n);
  },
};
