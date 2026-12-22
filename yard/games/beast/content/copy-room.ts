// Two of Everything (2026-12-22): a room one hand long (content/one-hand.ts) that asks which, as Lost Property does. The
// Wrong Copy sleeps on a second one of the last card he plays here. So what he keeps for last is what he takes home, and
// the card that would shut the door is not always the one he wants twice. The Copy keeps its own rule: every card aimed at
// the other two makes it push harder. Counted over 32 hands of real Hard runs: a careful player has the purse, the page and
// the second card in 81, 44 and 38 rooms of a hundred for 0.9 health a room; one who dares more in 78, 53 and 47 for 3.1.

import type { EnemyId } from "../../../packages/core/src/index.ts";
import type { OneHand } from "../mechanics/types.ts";

export const copyRoom = ([purse, page, copy]: readonly EnemyId[]): OneHand => ({
  bars: 4,
  rungs: [
    { at: purse!, pays: { pays: "money", n: 10 } },
    { at: page!, pays: { pays: "page" } },
    { at: copy!, pays: { pays: "copy" } },
  ],
});
