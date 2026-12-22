// Room for One More (2026-12-22): a room one hand long (content/one-hand.ts) where three are in the cage already, with just
// the bars that hold them. So the first one more pays a little and the second far more, and either may be the one that
// bursts it; and every loud card tells from the first, for all three hear it. Those three pay nothing: somebody else put
// them in there. Counted over 32 hands of real Hard runs an act: a careful player has the first in 69 rooms of a hundred in
// Act 1 and 62 in Act 3, both in 28 and 22, for 1.5 and 0.5 health a room; one who dares more has the first in 91 and 72,
// both in 47 and 25, for 4.9 and 1.4.

import type { OneHand } from "../mechanics/types.ts";

export const ONE_MORE: OneHand = {
  bars: 0,
  inside: 3,
  rungs: [
    { at: 4, pays: { pays: "money", n: 10 } },
    { at: 5, pays: { pays: "trophy", of: 2 } },
  ],
};
