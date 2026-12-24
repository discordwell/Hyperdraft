// How quickly what a page of the game's own moves goes, by his settings.

import type { Settings } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";

/** By how much every time there is multiplied: by the speed; 0 with motion off, where things are there and are gone. */
export const paceOf = (s: Pick<Settings, "motion" | "speed">): number => (levelOf(s.motion) === "off" ? 0 : speedFactor[s.speed]);
