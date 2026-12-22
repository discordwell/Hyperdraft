// The two marks (rules 7). Stung N: it takes N as its side's turn starts, and N falls by 1. Dazzled: a kin does nothing and
// blocks nothing this round; the hunter's next strike is halved, and each more halves one more. The chassis's statuses
// of the same names on a foe are what the screen shows, set here and nowhere else.

import type { EncSim, EnemyUid } from "../../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower, Who } from "../../types.ts";
import { unbuilt } from "../../unbuilt.ts";

export function sting(es: EncSim, s: FallState, who: Follower | EnemyUid, n: number, cause: Cause, by?: Who): void {
  return unbuilt("kernel", `sting ${[es, s, who, n, cause, by].length}`);
}
export function dazzle(es: EncSim, s: FallState, foe: EnemyUid, cause: Cause): void {
  return unbuilt("kernel", `dazzle ${[es, s, foe, cause].length}`);
}
