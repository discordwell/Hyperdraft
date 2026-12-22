// Whom the kin block, and what a strike of the hunt's meets (rules 5). The kin's rule is on the screen: each untapped kin,
// biggest first, blocks one striker: the biggest it kills and lives; else one it lives through; else one it trades with;
// it throws itself in front of others only to save the hunter. A kin blocks once a turn, for a strike made now as much
// as for one at the end. Through loses 1 more at the first guard, 2 more at the second, 3 more at the third, both ways.

import type { EncSim, HitAnswer, IncomingHit } from "../../../../packages/core/src/index.ts";
import type { FallState, Follower, KinBlock, Order } from "../types.ts";
import { unbuilt } from "../unbuilt.ts";

/** The blocks for these strikers as they stand now. */
export function blocksNow(es: EncSim, s: FallState, strikers: readonly Follower[]): readonly KinBlock[] {
  return unbuilt("round", `blocksNow ${[es, s, strikers].length}`);
}
/** The blocks as they will be for these orders: what the screen draws before END TURN and the round does. Pure. */
export function kinBlocks(es: EncSim, s: FallState, orders: readonly Order[]): readonly KinBlock[] {
  return unbuilt("round", `kinBlocks ${[es, s, orders].length}`);
}
export function fallBeforeBlock(es: EncSim, s: FallState, hit: IncomingHit): HitAnswer {
  return unbuilt("round", `fallBeforeBlock ${[es, s, hit].length}`);
}
export function fallAfterHit(es: EncSim, s: FallState, hit: IncomingHit): void {
  return unbuilt("round", `fallAfterHit ${[es, s, hit].length}`);
}
