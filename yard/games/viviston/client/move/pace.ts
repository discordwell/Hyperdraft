// How fast what moves between two pages moves, and when what flies arrives: by one count for what is seen (`flights.ts`)
// and what is heard (`sound/heard.ts`).

import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { readSettings } from "../../../../packages/shell/src/session/save.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../../packages/shell/src/stage/timing.ts";

/** 1 as drawn, less when the player wants it fast, 0 when nothing is to move. */
export function pace(): number {
  if (typeof window === "undefined") return 1;
  const { speed, motion } = readSettings(localStorage, namespaceOf("viviston"));
  return new URLSearchParams(location.search).has("still") || levelOf(motion) === "off" ? 0 : speedFactor[speed];
}

/** How long each thing is on its way, and how long after it the next of its kind leaves, ms as drawn. However many come, the last leaves within `most`. */
export const FLIGHT = { part: { ms: 560, apart: 60, most: 240 }, blood: { ms: 460, apart: 34, most: 300 }, box: { ms: 440, apart: 105, most: 520 } } as const;
export type Flying = keyof typeof FLIGHT;
/** How long after the first the `i`th of `n` leaves. */
export const leaves = (what: Flying, i: number, n: number): number => Math.min(FLIGHT[what].apart, FLIGHT[what].most / Math.max(1, n - 1)) * i * pace();
/** When it is there. */
export const lands = (what: Flying, i = 0, n = 1): number => FLIGHT[what].ms * pace() + leaves(what, i, n);
