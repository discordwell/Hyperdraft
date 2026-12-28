// Whom the stops Pip can go to next hold, so the stage builds their bodies while the chart is read and not in a fight's
// first frame. It knows more than the player does (a stop the lantern has not shown): it goes from here to the stage
// alone, never into what a page reads (engine.tsx `observe`), and nothing drawn differs by it.

import type { EnemyId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, caseAt, caseDef, openStops, stopAt } from "../../../packages/core/src/index.ts";
import { stateOf } from "./outcome.tsx";
import { choiceAt } from "../mechanics/road.ts";
import { played } from "./played.ts";

/** The places of their own the pages of those stops have, by the names the stage knows them by (skin/places.ts); one it has not built yet it leaves out itself. The one Pip is at is among them till he sails: Undo leads back into it. */
export function placesAhead(obs: object | null): readonly string[] {
  const state = obs === null ? undefined : stateOf(obs);
  if (state?.run.map === undefined) return [];
  const at = stopAt(state.run.map);
  return [...new Set([...(at === null ? [] : [at]), ...openStops(played(state), state.run)].flatMap((stop) => { const choice = choiceAt(state.run, state.run.mech?.["wick"] ?? null, stop); return stop.kind === "cove" || stop.kind === "shop" ? [`${stop.kind}-${state.run.act}`] : choice === null ? [] : [`dark:${choice.id}`]; }))];
}

const known = new WeakMap<object, readonly EnemyId[]>();

/** Each as often as one fight brings it. */
export function foesAhead(obs: object | null): readonly EnemyId[] {
  const state = obs === null ? undefined : stateOf(obs), had = obs === null ? undefined : known.get(obs);
  if (obs === null || state === undefined || had !== undefined) return had ?? [];
  const g = played(state), map = state.run.map, most = new Map<EnemyId, number>();
  for (const stop of map === undefined ? [] : openStops(g, state.run)) {
    const id = stop.kind === LAST_STOP ? bossCase(g, state.run) : caseAt(map!, stop);
    const foes = id === null ? [] : caseDef(g.content, id).enemies.map((slot) => slot.enemy);
    for (const foe of foes) most.set(foe, Math.max(most.get(foe) ?? 0, foes.filter((x) => x === foe).length));
  }
  const all = [...most].flatMap(([foe, n]) => Array.from({ length: n }, () => foe));
  known.set(obs, all);
  return all;
}
