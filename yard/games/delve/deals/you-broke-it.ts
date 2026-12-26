// Written from delve-deals 3 and its critic's change (2026-12-22): how a foe becomes a wall, how it gets up and how the
// Topple he is given comes to hand are mechanics/course/deals.ts, with the number to turn (`UP_WITH`).

import type { DealFile } from "../../../packages/core/src/index.ts";
import { BODIES } from "../content/bodies.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

export const YOU_BROKE_IT: DealFile = {
  name: "You Broke It, You Keep It",
  // 2026-12-24: which foes join it, in the words a face has room for.
  face: "Topple is in your hand every turn and throws one wall. A foe you fell joins your deck as a wall with its full health, unless called or woken. If broken, it gets up.",
  sets: {
    starterDeck: [...STARTER, "topple" as const].map(kindId),
    "firstChoice.cards": (["fold", "drive", "burst", "featherplug"] as const).map(kindId),
  },
  // A hit for half a boss's health with the boss still standing: the way round one throw a turn.
  leaves: [kindId("behindwall")],
  adds: BODIES,
};
