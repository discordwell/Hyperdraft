// The lift (2026-12-22): a room one hand long (content/one-hand.ts) that pays by how hard what he shut in pushes. So the
// push he builds bars against anywhere is here the prize too, and his own noise takes him higher: the bars and the push
// climb together until he stops, or until it bursts and he has nothing. Counted over 32 hands of real Hard runs an act: a
// careful player comes to the three floors in 75, 44 and 16 rooms of a hundred in Act 1 and 62, 44 and 16 in Act 2, for 1.6
// and 0.7 health a room; one who dares more in 78, 47 and 16, and 66, 56 and 22, for 2.0 and 3.5.

import type { OneHand } from "../mechanics/types.ts";

/** A lift: the bars that stand there, and the push each floor asks. A purse, a card out of his deck, and a choice of two trophies at the top. */
const lift = (bars: number, [first, second, top]: readonly [number, number, number]): OneHand => ({
  bars,
  rungs: [
    { at: { push: first }, pays: { pays: "money", n: 10 } },
    { at: { push: second }, pays: { pays: "off" } },
    { at: { push: top }, pays: { pays: "trophy", of: 2 } },
  ],
});

export const SERVICE_LIFT = lift(10, [7, 12, 17]);
export const GOODS_LIFT = lift(14, [10, 18, 26]);
