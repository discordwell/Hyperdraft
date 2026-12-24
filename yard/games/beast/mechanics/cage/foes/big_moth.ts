// Angle Grinder (2026-12-22, a man since 2026-12-24): his push is on the bars from outside too, so leaving one loose saves no bars.

import type { Foe } from "./foe.ts";

export const bigMoth: Foe = {
  says: () => "He pushes your bars from outside as hard as he would from inside.",
  more: [
    "Only while something is in your cage: with the cage empty he has nothing to cut open.",
    "In the cage he pushes the same, once.",
    "A cell holds him only if he was in the cage as the door shut, so one left loose is paid for again next turn.",
  ],
  outside: () => true,
};
