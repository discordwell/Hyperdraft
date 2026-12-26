// A foe whose Strength no Block stops (types.ts `FoeData.past`; the Devil): of each of its hits, as much as it has Strength
// gets past her Block (../hits.ts `carHit`). On a carriage that is enough to destroy it, and the carriage takes its share.

import type { TrainCtx } from "../../types.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";

/** How much of a hit by this foe, or by nobody, gets past any Block. */
export function pastBlock(ctx: TrainCtx, source: number | null): number {
  const foe = source === null ? undefined : ctx.port.foes().find((f) => f.uid === source);
  return foe !== undefined && ctx.foe(foe.key)?.past === true ? ctx.port.strengthOf(foe.uid) : 0;
}

export const PAST_TRAITS: Readonly<Record<Extract<FoeTrait, "past">, FoeTraitRow>> = {
  past: {
    says: () => "What its Strength adds to a hit gets past your Block.",
    more: () => "So the longer the fight, the more of each hit gets through. If the hit is on a carriage, that much is enough to destroy it.",
  },
};
