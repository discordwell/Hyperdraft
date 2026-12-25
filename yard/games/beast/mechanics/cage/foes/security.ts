// Red Right Hand (2026-12-22): while one is loose his hand is four cards, and the rest hang in his net.

import { O5 } from "../../../content/her-name.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The most cards his hand holds while one is loose, and the most a net does. */
const HAND = 4, NET = 4;

/**
 * The front loose one's net takes the last cards past four, and leaves the next one nothing to take. In the fight's
 * first hand the quiet Block card, which that hand always holds, stays with him: the last other card goes. A full net lets go of the
 * card longest in it. Regression (test/foes/no-lock.test.ts, 2026-12-24): it kept one more each turn for as long as he was loose, so after
 * a dozen turns the same four cards came round, and where none of them frightened anybody the fight never ended.
 */
function net(x: FoeCtx, first = false): void {
  if (x.inside) return;
  const hand = x.port.hand();
  const kept = first ? hand.findLast((c) => c.quietBlock === true)?.uid : undefined;
  const past = Math.max(0, hand.length - HAND);
  if (past === 0) return;
  x.take(hand.filter((c) => c.uid !== kept).slice(-past).map((c) => c.uid));
  x.drop((x.me.holds ?? []).slice(0, -NET));
}

export const security: Foe = {
  says: () => "While he's loose you hold four cards, and up to four more wait in his net until he runs in.",
  more: [
    "Cards you kept from last turn count among the four. A card that draws fills an empty place in your hand, and one drawn past four goes in the net.",
    "Each of them has his own net. The front one takes the cards, and only his run into the cage opens his net.",
    "A card in the net is not in your hand, your draw pile or your discard pile, and it stays there overnight.",
    "A net holds four. When it is full and takes another, the card longest in it goes to your discard pile.",
    `The one ${O5} calls to her lift is her own man, and brings no net.`,
  ],
  enters: (x) => net(x),
  starts: (x, turn) => net(x, turn === 1),
  drew: (x) => net(x),
  at: { ran: (x, p) => void (p.mine && x.giveBack()) },
};
