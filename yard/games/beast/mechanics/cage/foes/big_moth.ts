// The Floodlight Moth (2026-12-22): its push is on the bars from outside too, so leaving one loose saves no bars.

import type { Foe } from "./foe.ts";

export const bigMoth: Foe = {
  says: () => "It pushes your bars from outside as hard as it would from inside.",
  more: [
    "Only while something is in your cage: with the cage empty it has nothing to push at.",
    "In the cage it pushes the same, once.",
    "A cell holds it only if it was in the cage as the door shut, so one left loose is paid for again next turn.",
  ],
  outside: () => true,
};
