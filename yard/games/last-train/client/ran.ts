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

/** The main control of an ending, before the difficulty it starts, in Daisy's own words on the page of a run lost: "Take it again, on Hard". */
export const AGAIN = "Take it again";
