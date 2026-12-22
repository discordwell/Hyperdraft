// Cards: drawn, looked at, moved between her piles.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { Cause, FallState } from "../../types.ts";
import { unbuilt } from "../../unbuilt.ts";

export function draw(es: EncSim, s: FallState, n: number, cause: Cause): void {
  return unbuilt("kernel", `draw ${[es, s, n, cause].length}`);
}
/** Asked once nothing else waits, and in her turn alone; after END TURN it takes the dearest card by itself. */
export function look(es: EncSim, s: FallState, n: number, cause: Cause, o?: { readonly spend?: boolean; readonly grow?: number }): void {
  return unbuilt("kernel", `look ${[es, s, n, cause, o].length}`);
}
/** Moves a card out of whatever pile holds it. */
export function moveCard(es: EncSim, s: FallState, card: number, to: "hand" | "spent" | "top", cause: Cause): void {
  return unbuilt("kernel", `moveCard ${[es, s, card, to, cause].length}`);
}
