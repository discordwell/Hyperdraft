// On to the floor and off it. Joining, from anywhere and in any way, always happens the same way: the body stands, it does
// what it does as it joins, others hear it, and then a full floor makes room (rules 4): a fry sinks, or the smallest, and
// it may be the newcomer. `joinCost` is the one place that says who would go, so the screen can show it before.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower, Thing } from "../../types.ts";
import { unbuilt } from "../../unbuilt.ts";

/** What joins: a card by its uid (from the hand or a pile: it leaves it), or a body with none. */
export type Newcomer =
  | { readonly card: number; readonly young?: true }
  | { readonly key: "fry" | "pup" | "ghost" | "kin" | (string & {}); readonly tier?: number; readonly power: number; readonly toughness: number };
export type JoinOpts = {
  readonly cause: Cause;
  readonly quick?: boolean;
  readonly growth?: number;
  /** Aboard this follower: a guest, which takes no place. */
  readonly host?: number;
  readonly until?: number;
  /** What she named as she let the card go. */
  readonly aim?: { readonly foe: number | null; readonly things: readonly Thing[] };
};
export function join(es: EncSim, s: FallState, who: Newcomer, o: JoinOpts): Follower {
  return unbuilt("kernel", `join ${[es, s, who, o].length}`);
}
/** It dies: its card to the spent pile, food for its printed toughness (three at most), its guests swim on, and it sinks and leaves for all who hear. */
export function sink(es: EncSim, s: FallState, f: Follower, cause: Cause): void {
  return unbuilt("kernel", `sink ${[es, s, f, cause].length}`);
}
/** Back to her hand. One with no card is gone. */
export function lift(es: EncSim, s: FallState, f: Follower, cause: Cause): void {
  return unbuilt("kernel", `lift ${[es, s, f, cause].length}`);
}
/** Leaves and joins again: new, unhurt, its guests still aboard. */
export function rejoin(es: EncSim, s: FallState, f: Follower, o: { readonly cause: Cause; readonly growth?: boolean }): Follower {
  return unbuilt("kernel", `rejoin ${[es, s, f, o].length}`);
}
/** Who would sink to make room if `n` more joined a floor as it stands now, in the order they would go; "new" is the newcomer itself. */
export function whoGoes(es: EncSim, s: FallState, joining: { readonly key: string; readonly size: number }): Follower | "new" | null {
  return unbuilt("kernel", `whoGoes ${[es, s, joining].length}`);
}
