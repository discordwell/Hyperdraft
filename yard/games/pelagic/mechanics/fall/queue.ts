// One thing at a time (rules 3). Whatever happens is finished before the next thing it set off begins. Those that wait
// for it answer in this order: tricks she holds, followers in the order they joined (guests with their host), keepsakes;
// then cards whose line listens from a pile ("spent", "anywhere"). "For each" is counted as the line starts, and a line
// happens at most LINE_MOST times a turn. The dead sink between events: a follower or a kin with no toughness left, once
// the event that did it is finished.
//
// A verb does its thing at once and calls `happen` for what others may hear. `oneThing` wraps whatever she or the game
// starts (a card, an Act, an ink, a turn's start, one strike): when it returns, nothing is left to happen, except a look
// that must be asked (FallState.looks), which waits until then and is asked through core's scry with `take`.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import type { Ev, FallState } from "../types.ts";
import { unbuilt } from "../unbuilt.ts";

/** Something has happened: the ledger counts it, the log is told (with its cause), and those who hear it answer in turn. */
export function happen(es: EncSim, s: FallState, ev: Ev): void {
  return unbuilt("kernel", `happen ${String([es, s, ev].length)}`);
}

/** Does `run`, then works through all it set off, and sinks the dead, until nothing waits. Inside another, it joins that one's queue. */
export function oneThing(es: EncSim, s: FallState, run: () => void): void {
  return unbuilt("kernel", `oneThing ${String([es, s, run].length)}`);
}
