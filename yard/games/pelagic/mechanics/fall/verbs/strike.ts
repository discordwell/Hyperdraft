// Blows: a card's damage, and one strike of a follower's wherever it happens (at the turn's end, or now, in the middle of
// her turn). The order of a round's strikes is round.ts's; whom the kin block is block.ts's.

import type { EncSim, EnemyUid } from "../../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower } from "../../types.ts";
import { unbuilt } from "../../unbuilt.ts";

/** Damage to a foe that is no strike. Returns what it lost. `rich`: food more if that sinks it. */
export function hit(es: EncSim, s: FallState, foe: EnemyUid, n: number, cause: Cause, rich?: number): number {
  return unbuilt("kernel", `hit ${[es, s, foe, n, cause, rich].length}`);
}
/** Damage to one of hers that is no strike. */
export function hurt(es: EncSim, s: FallState, f: Follower, n: number, cause: Cause): void {
  return unbuilt("kernel", `hurt ${[es, s, f, n, cause].length}`);
}
/** Its power doubles this turn: the power it has at this moment is added (Shoal comes later, as it strikes). */
export function double(es: EncSim, s: FallState, f: Follower, cause: Cause): void {
  return unbuilt("kernel", `double ${[es, s, f, cause].length}`);
}
/**
 * It strikes now (rules 5): at once, new or tapped, and is not tapped by it. A kin may block it, by the rule on the
 * screen, and has then blocked this turn. `clear`: nothing blocks it. `unhurt`: it is not struck back. `at`: this kin and no other.
 */
export function strikeNow(es: EncSim, s: FallState, f: Follower, cause: Cause, o?: { readonly clear?: boolean; readonly unhurt?: boolean; readonly at?: EnemyUid }): void {
  return unbuilt("round", `strikeNow ${[es, s, f, cause, o].length}`);
}
