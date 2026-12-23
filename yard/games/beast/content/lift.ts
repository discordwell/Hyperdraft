// The lift (2026-12-22): a room one hand long (content/one-hand.ts) that pays by how hard what he shut in pushes. So the
// push he builds bars against anywhere is here the prize too, and his own noise takes him higher: the bars and the push
// climb together until he stops, or until it bursts and he has nothing. A fresh player's hand came to no floor at all
// (7, 12 and 17, with 10 bars): the first is for a small hand now, and the sleeper in front is in a bad dream already.
// Counted over 48 hands of real Hard runs an act: a careful player comes to the three floors in 96, 62 and 31 rooms of a
// hundred in Act 1 and 94, 52 and 17 in Act 2, for 3.7 and 1.5 health a room; one who dares more in 96, 60 and 35, and 94,
// 65 and 25, for 4.3 and 3.5. Before, 31 and 17 careful hands of a hundred had nothing to win.

import type { OneHand } from "../mechanics/types.ts";

/** A lift: the bars that stand there, the Fright on the one that dreams, and the push each floor asks. A purse, a card out of his deck, and a choice of two trophies at the top. */
const lift = (bars: number, dreams: number, [first, second, top]: readonly [number, number, number]): OneHand => ({
  bars,
  dreams,
  rungs: [
    { at: { push: first }, pays: { pays: "money", n: 10 } },
    { at: { push: second }, pays: { pays: "off" } },
    { at: { push: top }, pays: { pays: "trophy", of: 2 } },
  ],
});

export const SERVICE_LIFT = lift(6, 3, [4, 9, 14]);
export const GOODS_LIFT = lift(12, 6, [5, 16, 25]);
