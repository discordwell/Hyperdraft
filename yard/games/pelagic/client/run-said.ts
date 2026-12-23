// What is said of a run that is over: how deep it got, and who beat her. Its ending says it (ended.tsx), and the browser
// remembers it for the title (packages/shell/src/session/past.ts).

import type { EnemyId } from "../../../packages/core/src/index.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import type { Beater } from "./hers.tsx";
import type { PgObs, Shape } from "./shape.tsx";

/** The act's depth as the story names it ("The Blue"), from the content's acts. */
export function depthName(act: number): string {
  return game.content.acts.find((a) => a.act === act)?.name ?? `Act ${act}`;
}

/** What the browser remembers of a run once it is over: how deep it got, and who beat her. */
export const runSaid: NonNullable<GameClient<Shape>["runSaid"]> = (o) => ({ where: depthSaid(o.run.act), by: beaterOf(o) });
export const depthSaid = (act: number): string => `${act === 3 ? "at" : "in"} ${depthName(act)}`;
export const beaterOf = (o: PgObs): Beater | null => (o.beatBy === null ? null : { foe: o.beatBy, name: game.content.enemies[o.beatBy as EnemyId]?.name ?? "" });
