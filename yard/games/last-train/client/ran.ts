// A run as the browser remembers it (the shell's session/past.ts; the owner, 2026-12-22: "I want to try streaking on
// these runs."): the day it got to, and what beat her.

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { actSaid, whatBeat } from "../../../packages/protocol/src/index.ts";
import type { LogEntry } from "../../../packages/core/src/index.ts";
import type { Shape } from "./shape.tsx";

export const runSaid: NonNullable<GameClient<Shape>["runSaid"]> = (o, end) => {
  const { act, day } = o.inner.run;
  return { where: `on day ${day} of ${actSaid(act)}`, by: end === null ? null : whatBeat(end.shown as readonly LogEntry[], end.before.inner) };
};

/** What stands before her health where a saved run says where it is: the title draws its sign there. */
export const HEALTH = "\u2665";
/** Where the run CONTINUE goes back to stands (title.tsx): "Act 1, stop 6", and her health of what she can have. */
export const goesOn: NonNullable<GameClient<Shape>["goesOn"]> = (o) => {
  const { act, day, hp, maxHp } = o.inner.run;
  return `Act ${act}, stop ${Math.max(1, day)}${HEALTH}${hp}/${maxHp}`;
};

/** The main control of an ending, before the difficulty it starts, in Daisy's own words on the page of a run lost: "Take it again, on Hard". */
export const AGAIN = "Take it again";
