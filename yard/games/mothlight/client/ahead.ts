// Whom the stops Pip can go to next hold, so the stage builds their bodies while the chart is read and not in a fight's
// first frame. It knows more than the player does (a stop the lantern has not shown): it goes from here to the stage
// alone, never into what a page reads (engine.tsx `observe`), and nothing drawn differs by it.

import type { EnemyId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, caseAt, caseDef, openStops } from "../../../packages/core/src/index.ts";
import { stateOf } from "./outcome.tsx";
import { played } from "./played.ts";

/** The coves and the trading boats among those stops, by the name the stage knows them by (skin/places.ts). */
export function placesAhead(obs: object | null): readonly string[] {
  const state = obs === null ? undefined : stateOf(obs), open = state?.run.map === undefined ? [] : openStops(played(state), state.run);
  return ["cove", "shop"].flatMap((kind) => (open.some((stop) => stop.kind === kind) ? [`${kind}-${state!.run.act}`] : []));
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
