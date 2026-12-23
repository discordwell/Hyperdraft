// Written from beast-deals 4 and its critic's changed face (2026-12-22), and changed again once it was counted: with "exactly
// two heads" a room of three could never be held, since the last one always follows the second in. The rule, who is paired
// and who is left over, is mechanics/cage/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { trophyId } from "../content/keys.ts";

export const A_CELL_FOR_TWO: DealFile = {
  name: "A Cell for Two",
  face: "A dating show. Heads in the cage pair off as they run in, and a pair pushes only its extra push. Whoever's left over pushes twice as hard.",
  sets: {},
  // It makes a Special Guest three heads, so the one card that is a date for a thing on its own stops being one.
  leaves: (["collector_shelf"] as const).map(trophyId),
};
