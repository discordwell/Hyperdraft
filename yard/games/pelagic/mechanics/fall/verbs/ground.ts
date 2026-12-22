// Sources and mana.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { Cause, Colour, FallState } from "../../types.ts";
import { unbuilt } from "../../unbuilt.ts";

export function gain(es: EncSim, s: FallState, n: number, cause: Cause, colour?: Colour): void {
  return unbuilt("kernel", `gain ${[es, s, n, cause, colour].length}`);
}
/** A source goes down: from her hand it is her lay for the turn, by a card it is not. It counts, and does what it does as it is laid. */
export function lay(es: EncSim, s: FallState, card: number, cause: Cause): void {
  return unbuilt("kernel", `lay ${[es, s, card, cause].length}`);
}
/** A laid source sinks to the spent pile, or goes back to her hand. */
export function unlay(es: EncSim, s: FallState, card: number, to: "spent" | "hand", cause: Cause): void {
  return unbuilt("kernel", `unlay ${[es, s, card, to, cause].length}`);
}
