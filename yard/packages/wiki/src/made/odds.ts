// The chance to have seen a card or a relic at least once by the end of each act, on the plan's usual way (plan/): what
// the plan page works out, kept for the wiki's entries.

import type { Address } from "../entries.ts";
import { chances } from "../plan/chance.ts";
import { endsOf } from "../plan/met.ts";
import type { RunPlan } from "../plan/plan.ts";
import { usualRoute } from "../plan/plan.ts";

const thousandths = (x: number): number => Math.round(x * 1000) / 1000;

/** By address; a thing no stop of that way ever shows is left out. */
export function seenBy(plan: RunPlan): ReadonlyMap<Address, readonly number[]> {
  const ends = endsOf(usualRoute(plan));
  return new Map([...chances(plan)].flatMap(([id, c]) => {
    const seen = ends.map((at) => thousandths(c.along[at]!.seen));
    return seen.some((x) => x > 0) ? [[id as Address, seen] as const] : [];
  }));
}
