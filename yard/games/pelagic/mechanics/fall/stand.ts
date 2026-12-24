// Somebody may look on while a step is played (client/engine.tsx): a screen that tells the step event by event asks what the
// numbers were as each was told, and never works them out from the events. With nobody looking on nothing is read.

import type { EncSim, MechAbout } from "../../../../packages/core/src/index.ts";
import type { FallEv, FallState } from "../types.ts";

/** Called as each event is told, with which it is and its `about` (the event's own object, by which it is known again), and with null once a card is paid for, before anything is told of it. */
type Looks = (es: EncSim, s: FallState, told: { readonly ev: FallEv; readonly about: MechAbout } | null) => void;

let looks: Looks | null = null;

export const seen: Looks = (es, s, told) => looks?.(es, s, told);

/** Plays `step` with `by` looking on. */
export function watched<T>(by: Looks, step: () => T): T {
  const was = looks;
  looks = by;
  try {
    return step();
  } finally {
    looks = was;
  }
}
