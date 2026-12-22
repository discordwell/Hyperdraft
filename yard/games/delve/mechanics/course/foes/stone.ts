// The Risen Stone (2026-12-22): the first laid card to strike it each Work sticks in it and does nothing to it. As the
// Work ends the card goes into the stone, and the third to stick splits it on the spot.

import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import type { Foe } from "./foe.ts";
import { giveBack, intoArms } from "./holds.ts";

/** The stuck cards that split it. */
const SPLITS = 3;

export const stone: Foe = {
  says: () => "The first card to strike it each Work sticks in it and does nothing. Three stuck cards split it.",
  more: [
    "Every hit of that card on it is stopped for this Work; its hits on other foes land, and so does all else it does. As the Work ends the card goes into the stone, and is out of the fight until the stone falls. The third card to stick splits it at once, and what fires after it strikes the next foe.",
    "Only a card you lay sticks. What stands on the course strikes it freely, on the Work it is laid too, and so does a card that fires from your hand. A card that digs on the face does not strike. Burst the Vein strikes after the Work, so it sticks only if no card did before it.",
    "When it falls, the cards in it are in your hand as your next turn starts. The third goes to your discard pile as usual. A card that is used up fills its place in the stone and is gone. Cracks bite it as they bite anything.",
  ],
  has: (me, thing) => {
    const n = me.n ?? 0;
    const names = (me.holds ?? []).map(thing);
    return n === 0 ? null : `${n} of ${SPLITS} stuck${names.length === 0 ? "" : `: ${names.join(" and ")}`}.`;
  },
  lets: (x, hit) => {
    const { me, c } = x;
    const stuck = me.own?.["stuck"];
    if (stuck === hit.card) return 0;
    if (stuck !== undefined || !hit.laid || c.built.some((b) => b.uid === hit.card)) return hit.amount;
    me.own = { stuck: hit.card };
    x.sign("sticks", { card: hit.card });
    if ((me.n ?? 0) + 1 === SPLITS) {
      x.sign("splits", { foe: x.foe });
      x.fall();
    }
    return 0;
  },
  ends: ({ es, me }) => {
    const stuck = me.own?.["stuck"];
    delete me.own;
    if (stuck === undefined) return;
    me.n = (me.n ?? 0) + 1;
    if (intoArms(es, Number(stuck))) me.holds = [...(me.holds ?? []), Number(stuck)];
  },
  // Its number is the cards stuck in it, and no block of hers.
  falls: (x) => giveBack({ ...x, me: { ...x.me, n: 0 } }),
  spent: ({ es, me, foe }) => ((enemyByUid(es, foe as EnemyUid)?.hp ?? 0) * (me.n ?? 0)) / SPLITS,
};
