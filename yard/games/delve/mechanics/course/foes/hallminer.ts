// The Hall Miner (2026-12-22): the King's porter. With full arms he only closes ranks, and he stands in front of the King
// (arrive.ts). Felled, he goes over onto the King (as asked: "What falls in front of him falls on him"): six tenths of
// what a deck of 100 to 500 a turn dealt went into Miners and never reached him, and it won 8 of 56.

import type { EnemyState } from "../../../../../packages/core/src/index.ts";
import { act3FoeId } from "../../../content/act3/foes.ts";
import type { Foe, FoeCtx } from "./foe.ts";
import { armsEmpty, giveBack, heldSaid } from "./holds.ts";

const RANKS = "Close Ranks";
const THE_KING = act3FoeId("stowe");
const kingOf = ({ es }: FoeCtx): EnemyState | undefined => es.enc.enemies.find((e) => e.enemy === THE_KING);

export const hallminer: Foe = {
  says: () => "He carries what the King took. Fell him: it is yours again, and he falls on the King for his full health.",
  brief: () => "Fell him: what he carries is yours again, and he falls on the King for his full health.",
  more: [
    "Fell him, by any means, and the card is in your hand as your next turn starts, beside that turn's whole draw. The block is back too, as your last one.",
    "However he is felled, he falls onto the King. That is one hit of his full health, the number his bar is out of. The King's Guard takes it first. It counts for no card, so it never changes which one the King takes.",
    "While he carries a card or a block he only Closes Ranks. The King hands to the one nearest you whose arms are empty, on the turn after he took it. One who came in this turn takes nothing yet.",
    "At a notch of the King's health one of them steps onto your blocks. What lies or stands on his block does nothing until he is felled. Fell him before your Work comes to his block, and it activates. On the blocks he still takes the hits meant for the King, and he still strikes.",
    "Of the two who open the King's fight, one strikes first and one closes ranks.",
  ],
  has: (me, thing) => [me.at === undefined ? null : `He stands on block ${me.at + 1}: nothing there activates.`, heldSaid(me, thing, "carries")].filter((s) => s !== null).join(" ") || null,
  covers: ({ at }) => (at === undefined ? null : [at, at]),
  enters: (x) => {
    if (x.es.enc.turn === 0 && x.nth === 1) x.me.own = { second: 1 };
  },
  shows: ({ me }, picked) => (!armsEmpty(me) ? RANKS : me.own?.["second"] !== 1 ? picked : picked === RANKS ? "Strike" : RANKS),
  falls: (x) => {
    const king = kingOf(x);
    if (king !== undefined) x.topple(king.uid);
    // The fight may end there.
    if (x.es.enc.outcome === null) giveBack(x);
  },
  // What he will come down on the King for is health of the King's as good as gone.
  spent: (x) => Math.min(kingOf(x)?.hp ?? 0, x.es.enc.enemies.find((e) => e.uid === x.foe)?.maxHp ?? 0),
};
