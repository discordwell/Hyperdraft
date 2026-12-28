// Ruth in his rooms: where the room has her among its people, and wherever she has a line in it (content/room-lines.ts). She
// follows him with her binder, so she stands behind him, out of everybody's way; while she is held (acts.ts) she is not there.

import { game } from "../content/index.ts";
import { ROOM_LINES } from "../content/room-lines.ts";
import { ruthHeld } from "./acts.ts";
import type { Point } from "../../../packages/shell/src/game.ts";
import type { BeastObs } from "./shape.tsx";

const PREFIX = "beast_", NAME = "Ruth";
const THERE: ReadonlySet<string> = new Set(
  Object.values(game.content.cases)
    .filter((c) => c.people.some((p) => game.content.people[p.who]?.name === NAME) || Object.values(ROOM_LINES[c.id.slice(PREFIX.length)] ?? {}).some((lines) => lines.some((l) => l.by === "keeper")))
    .map((c) => c.id as string),
);

/** Whether she comes along to a fight, by its case. */
export const ruthComesTo = (fight: string, o: BeastObs): boolean => THERE.has(fight) && !ruthHeld(o);
export const ruthIsThere = (o: BeastObs | null): boolean => o?.screen.view === "encounter" && ruthComesTo(o.screen.case.id as string, o);

/** Where she stands and how tall she is, by him: a step further back, between him and the cage. */
export const ruthStand = (him: { readonly feet: Point; readonly height: number }): { readonly feet: Point; readonly height: number } => ({ feet: { x: him.feet.x + 0.4 * him.height, y: him.feet.y - 0.11 * him.height }, height: 0.62 * him.height });
