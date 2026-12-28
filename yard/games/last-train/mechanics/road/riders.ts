// Who stands at a Pick-up. Three riders wait along each act's line, in an order of the seed's. Two stand at a Pick-up and the
// train slows for one, who brings her carriage and her help; the one left is at the act's next, beside the third.

import type { RunState } from "../../../../packages/core/src/index.ts";
import { rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { Choice } from "../../content/events/rows.ts";
import type { RiderKey } from "../../content/riders.ts";
import { RIDERS, RIDER_KEYS } from "../../content/riders.ts";
import type { TrainRun } from "../types.ts";
import { onRoad, roadOf } from "./state.ts";

/** The act's riders in the order they come to the line. */
function order(run: RunState): RiderKey[] {
  const left = RIDER_KEYS.filter((k) => RIDERS[k].act === run.act);
  const out: RiderKey[] = [];
  while (left.length > 0) out.push(...left.splice(rollBelow(run.seed, rngKeys.event(run.act, "riders", "order"), out.length, left.length), 1));
  return out;
}

/** Who stands at a Pick-up now: one left at the last, then those not met yet, two in all. */
export function standing(run: RunState, r: TrainRun | null): RiderKey[] {
  const aboard = new Set(r?.riders ?? []);
  const left = roadOf(r).left ?? [];
  const waiting = order(run).filter((k) => !aboard.has(k));
  return [...waiting.filter((k) => left.includes(k)), ...waiting.filter((k) => !left.includes(k))].slice(0, 2);
}

/** Whether she was left at a Pick-up before this one. */
export const stoodBefore = (r: TrainRun | null, key: RiderKey): boolean => (roadOf(r).left ?? []).includes(key);

/** Taking a rider, as a choice of steps. */
export function riderChoice(key: RiderKey): Choice {
  const { name, health } = RIDERS[key];
  const the = name.replace(/^The /, "the ");
  return { key, name: `Pick up ${the}`, steps: [...(health === undefined ? [] : [{ do: "lose", n: health } as const]), { do: "carriage", n: 1, of: key }, { do: "ride", who: key }] };
}

/** Those who stood there and were not taken are left behind. */
export function leaveOthers(run: RunState, r: TrainRun, taken: RiderKey | null): TrainRun {
  const left = standing(run, r).filter((k) => k !== taken);
  const was = (roadOf(r).left ?? []).filter((k) => k !== taken);
  return onRoad(r, { left: [...new Set([...was, ...left])] });
}
