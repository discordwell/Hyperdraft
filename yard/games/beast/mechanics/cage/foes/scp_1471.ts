// SCP-1471, the second of Act 2's bosses (asked for 2026-12-24): the tall one that is in every photo. Each card he plays
// brings it a step nearer; right behind him it strikes at once, and starts again from far away. Every card is free in this
// game, and here for once one has a price: a step.

import type { Foe, FoeCtx } from "./foe.ts";

/** The steps from the far end of the room to right behind him. A hand of five and the turn's end are six of them. */
export const FAR = 7;
/** What it hits for once it is there. */
export const STRIKE = 14;
/** The word on its hit (core `AttackOp.flags`): it lands once it is right behind him. */
export const BEHIND = "behind";
/** The same in the text game, after the number: how far it still has to go, where a fight says it. */
export const behindSays = (steps?: number): string => (steps === undefined ? "once it is right behind you" : steps === 1 ? "it is right behind you" : `${steps} steps to go`);

/** The steps it still has to go. */
const away = (x: Pick<FoeCtx, "me">): number => x.me.away ?? FAR;

export const scp1471: Foe = {
  says: () => "Each card you play brings it a step nearer. Right behind you, it strikes, and starts again far away.",
  more: [
    "Over its head stand what it hits for and the steps it still has to go. On the last one, the next card you play brings the blow.",
    // As asked (2026-12-24): the end of a turn is named in its explanation.
    "The end of your turn is a step as well, so it comes whether you play or not.",
    "The card does all it does first, so Block from the last card stops the blow.",
    "In the cage it takes no step.",
    "Take its move with a prize, and it stands still for the rest of the turn.",
  ],
  enters: (x) => {
    x.me.away = FAR;
  },
  done: (x, { card }) => {
    // One that has lost its move stands still.
    if (card === null || x.inside || x.move === null) return;
    x.me.away = away(x) - 1;
    if (x.me.away > 0) return;
    x.me.away = FAR;
    const n = x.port.lands(x.uid, STRIKE);
    x.sign("strikes", { thing: x.uid }, n);
    x.strikeFlat(n);
  },
  // Its own move is a step as well, and the blow where that is the last.
  blow: (x, as) => ({ amount: as.amount, times: away(x) === 1 ? 1 : 0, counting: true }),
  after: (x) => {
    x.me.away = away(x) === 1 ? FAR : away(x) - 1;
  },
};
