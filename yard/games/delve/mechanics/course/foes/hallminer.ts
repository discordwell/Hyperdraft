// The Hall Miner (2026-12-22): the King's porter. With full arms he only closes ranks, and he stands in front of the King.

import { moveEnemy } from "../../../../../packages/core/src/index.ts";
import type { Foe, FoeCtx } from "./foe.ts";
import { armsEmpty, giveBack } from "./holds.ts";

const RANKS = "Close Ranks";

/** One who comes in after the King takes his place in front of him, behind the rest of the rank. */
export function joinRank({ es, foe }: Pick<FoeCtx, "es" | "foe">, king: string): void {
  const line = es.enc.enemies;
  const at = line.findIndex((e) => e.enemy === king);
  const me = line.find((e) => e.uid === foe);
  if (me !== undefined && at !== -1 && line.indexOf(me) > at) moveEnemy(es, me.uid, at);
}

export const hallminer: Foe = {
  says: () => "He carries what the King took. Fell him, and it is yours again.",
  more: [
    "Fell him, by any means, and the card is in your hand as your next turn starts, beside that turn's whole draw. The block is back at the right end of the course.",
    "While he carries a card or a block he only Closes Ranks. The King hands to the one nearest you whose arms are empty. One who came in this turn takes nothing yet.",
    "Of the two who open the King's fight, one strikes first and one closes ranks.",
  ],
  has: (me, thing) => {
    const held = [...(me.holds ?? []).map(thing), ...((me.n ?? 0) > 0 ? ["a block of your course"] : [])];
    return held.length === 0 ? null : `He carries ${held.join(" and ")}.`;
  },
  enters: (x) => {
    if (x.es.enc.turn === 0 && x.nth === 1) x.me.own = { second: 1 };
    joinRank(x, "delve_stowe");
  },
  shows: ({ me }, picked) => (!armsEmpty(me) ? RANKS : me.own?.["second"] !== 1 ? picked : picked === RANKS ? "Strike" : RANKS),
  falls: giveBack,
};
