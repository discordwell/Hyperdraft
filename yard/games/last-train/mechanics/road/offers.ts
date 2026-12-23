// The two offers the Devil makes at a stop: by the seed, among those he can make this run as it stands, and none she has taken
// that she could not take twice.

import type { MapStop, RunState } from "../../../../packages/core/src/index.ts";
import { rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { OfferKey, OfferRow } from "../../content/events/offers.ts";
import { OFFERS, OFFER_KEYS } from "../../content/events/offers.ts";
import type { At } from "./steps.ts";
import { canTake } from "./steps.ts";
import type { TrainRun } from "../types.ts";
import { trainTuning } from "../train/tuning.ts";

/** Whether what he says of an offer is so now. */
function so(at: At, row: OfferRow): boolean {
  if (row.while === "worn") return at.run.hp * 4 <= at.run.maxHp * 3;
  if (row.while === "short") return at.r.flatcars + 2 <= trainTuning(at.game).cap;
  return true;
}

/** Whether she has it already. */
const had = (r: TrainRun, key: OfferKey): boolean => OFFERS[key].steps.some((s) => s.do === "owe" && r.owed?.[s.what] !== undefined);

/** The two offers he makes at a stop. */
export function offersAt(at: Omit<At, "choice">, run: RunState, stop: MapStop): OfferKey[] {
  const may = OFFER_KEYS.filter((k) => so({ ...at, choice: k }, OFFERS[k]) && !had(at.r, k) && canTake({ ...at, choice: k }, OFFERS[k].steps));
  const out: OfferKey[] = [];
  while (out.length < 2 && may.length > 0) out.push(...may.splice(rollBelow(run.seed, rngKeys.event(run.act, stop.id, "offers"), out.length, may.length), 1));
  return out;
}
