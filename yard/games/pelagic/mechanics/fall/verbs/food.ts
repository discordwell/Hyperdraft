// Food: into the fall, out of it by mouth, out of it by fire.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower } from "../../types.ts";
import { unbuilt } from "../../unbuilt.ts";

/** `mine`: it counts as dropped by her this turn (her cards, her dead); the hunt's dead leave food that is not. */
export function drop(es: EncSim, s: FallState, n: number, cause: Cause, mine?: boolean): void {
  return unbuilt("kernel", `drop ${[es, s, n, cause, mine].length}`);
}
/** It eats up to `n` now and is not tapped by it. A young one's need is used up first; the rest is growth. Returns the food taken. */
export function gulp(es: EncSim, s: FallState, f: Follower, n: number, cause: Cause, how?: "eat" | "gulp"): number {
  return unbuilt("kernel", `gulp ${[es, s, f, n, cause, how].length}`);
}
/** Grows for good, while it stays on the floor. */
export function grow(es: EncSim, s: FallState, f: Follower, n: number, cause: Cause): void {
  return unbuilt("kernel", `grow ${[es, s, f, n, cause].length}`);
}
/** Burns up to `n` food; the hunter takes the tuning's `vent` for each. With no food it is no Vent. Returns the food burned. */
export function vent(es: EncSim, s: FallState, n: number, cause: Cause): number {
  return unbuilt("kernel", `vent ${[es, s, n, cause].length}`);
}
