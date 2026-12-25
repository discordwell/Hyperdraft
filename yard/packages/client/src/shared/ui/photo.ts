import type { RunView } from "@yard/core";
import { witnessOf } from "@yard/content-noir";

/**
 * Where the photograph of whoever tells the run stands in a fight on a phone: in the place of his relics' sign until he has
 * one, then beside it; null where the last act's kit has that room, and the list behind the sign says who tells it. Pointing
 * at it says what is different their way, so it is in reach in every other fight.
 */
export function photoOnPhone(run: Pick<RunView, "tuning" | "relics" | "kit">): "alone" | "beside" | null {
  if (witnessOf(run.tuning?.name) === null) return null;
  return run.relics.length === 0 ? "alone" : run.kit === undefined ? "beside" : null;
}
