// How deep a run is and what is said of it: her line hangs by it (line.tsx), the title says it of the run that waits and of
// the last ones (title.tsx; the browser remembers those, packages/shell/src/session/past.ts), and its ending who beat her
// (ended.tsx).

import type { EnemyId, Observation } from "../../../packages/core/src/index.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import type { Beater } from "./hers.tsx";
import type { PgObs, Shape } from "./shape.tsx";

/** The act's depth as the story names it ("The Blue"), from the content's acts. */
export function depthName(act: number): string {
  return game.content.acts.find((a) => a.act === act)?.name ?? `Act ${act}`;
}

/** The metres each act goes down, from its first stop's water to its boss's: the light ends at 200, the last of the slope at 4000. */
const METRES: Readonly<Record<number, readonly [from: number, to: number]>> = { 1: [0, 200], 2: [200, 1000], 3: [1000, 4000] };

/** How deep she is: in metres, and as a share of the whole way down, an equal part of it for each act. */
export function depthNow(run: Pick<Observation["run"], "act" | "map">): { readonly metres: number; readonly share: number } {
  const { act, map } = run;
  const row = map?.stops.find((s) => s.id === map.at)?.row;
  const rows = Math.max(1, ...(map?.stops ?? []).map((s) => s.row + 1));
  const down = row === undefined ? 0 : (row + 1) / rows;
  const [from, to] = METRES[act] ?? METRES[3]!;
  return { metres: Math.round((from + (to - from) * down) / 5) * 5, share: Math.min(1, (act - 1 + down) / game.content.acts.length) };
}

/** What the browser remembers of a run once it is over: how deep it got, and who beat her. */
export const runSaid: NonNullable<GameClient<Shape>["runSaid"]> = (o) => ({ where: `at ${depthNow(o.run).metres} m`, by: beaterOf(o) });
/** Where the run that waits stands, under CONTINUE. */
export const goesOn: NonNullable<GameClient<Shape>["goesOn"]> = (o) => `${o.run.hp} health, ${depthNow(o.run).metres} m down`;
/** Over the cards that stayed home in a run's last hunt: on the deck's page as it ends (deck.tsx), and in a kept run's list. */
export const STAYED = "Stayed home";
export const depthSaid = (act: number): string => `${act === 3 ? "at" : "in"} ${depthName(act)}`;
export const beaterOf = (o: PgObs): Beater | null => (o.beatBy === null ? null : { foe: o.beatBy, name: game.content.enemies[o.beatBy as EnemyId]?.name ?? "" });
