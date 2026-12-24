// The stop she stands at, as the page reads it: the choices it holds out, and the way past them.

import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { RiderKey } from "../content/riders.ts";
import { isRider } from "../content/riders.ts";
import type { StopNow, Way } from "../mechanics/road/stops.ts";
import { ROAD_ACT } from "../mechanics/road/stops.ts";
import type { Model } from "./shape.tsx";
import { pageObs } from "./shape.tsx";

/** The stop the page stands at, or null: the presented page's own, so it stays drawn while the step that answers it plays. */
export const stopOf = (m: Model): StopNow | null => {
  const o = pageObs(m);
  return o === null || o.inner.screen.view !== "board" ? null : (o.road?.stop ?? null);
};

/** The stop's choices and its way past, which is always the last. */
export const waysOf = (stop: StopNow): { readonly choices: readonly Way[]; readonly past: Way } => ({ choices: stop.ways.slice(0, -1), past: stop.ways.at(-1)! });

/** What a choice is of, as the rules name it: a rider's key, `it/<card>`. */
export const choiceOf = (w: Way): string => w.payload.slice(ROAD_ACT.length);

/** The riders who wait at a stop. */
export const ridersAt = (stop: StopNow): readonly RiderKey[] => stop.ways.map(choiceOf).filter(isRider);

/** The key a choice is taken by. */
export const wayKey = (w: Way): ActionKey => `mech:train:${w.payload}` as ActionKey;
