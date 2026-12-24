// Written from beast-deals 10 and its critic's changed face (2026-12-22). The rule, who sleeps in the cage and what wakes
// them, is mechanics/cage/deals.ts and its numbers mechanics/cage/tuning.ts `STORAGE`.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { trophyId } from "../content/keys.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";

export const SHUSH_STORAGE: DealFile = {
  name: "Shush Storage",
  face: "An intern sleeps in the cage with everyone you shut in last fight, each a head. Loud 2 or more wakes them for the turn, and each pushes 3. Peer Pressure joins your deck.",
  sets: { starterDeck: [...STARTER, "peer_pressure" as const].map(kindId) },
  // With these no noise would ever reach the ones asleep.
  leaves: (["earplugs"] as const).map(trophyId),
};
