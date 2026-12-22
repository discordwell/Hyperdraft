// The Hall Miner (2026-12-22): the King's porter. With full arms he only closes ranks, and he stands in front of the King (arrive.ts).

import type { Foe } from "./foe.ts";
import { armsEmpty, giveBack, heldSaid } from "./holds.ts";

const RANKS = "Close Ranks";

export const hallminer: Foe = {
  says: () => "He carries what the King took. Fell him, and it is yours again.",
  more: [
    "Fell him, by any means, and the card is in your hand as your next turn starts, beside that turn's whole draw. The block is back at the right end of the course.",
    "While he carries a card or a block he only Closes Ranks. The King hands to the one nearest you whose arms are empty, on the turn after he took it. One who came in this turn takes nothing yet.",
    "Of the two who open the King's fight, one strikes first and one closes ranks.",
  ],
  has: (me, thing) => heldSaid(me, thing, "carries"),
  enters: (x) => {
    if (x.es.enc.turn === 0 && x.nth === 1) x.me.own = { second: 1 };
  },
  shows: ({ me }, picked) => (!armsEmpty(me) ? RANKS : me.own?.["second"] !== 1 ? picked : picked === RANKS ? "Strike" : RANKS),
  falls: giveBack,
};
