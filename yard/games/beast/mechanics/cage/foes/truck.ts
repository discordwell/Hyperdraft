// SCP-3899 (2026-12-24): its push is on the bars from outside too, so leaving it loose saves no bars. The rule is the Angle
// Grinder's of 2026-12-22.

import type { Foe } from "./foe.ts";

export const truck: Foe = {
  about: "A black truck whose driver says he's the death of all barriers. Your cage is one.",
  says: () => "It pushes your bars from outside as hard as it would from inside.",
  more: [
    "Only while something is in your cage: an empty one it leaves standing.",
    "In the cage it pushes the same, once.",
    "A cell holds it only if it was in the cage as the door shut, so left loose it is paid for again next turn.",
  ],
  outside: () => true,
};
