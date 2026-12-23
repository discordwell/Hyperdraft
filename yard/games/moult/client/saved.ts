// A run an earlier build saved, opened by this one: the game changes several times a day while somebody is in a run.
// Core's `continueRetired` fills in what a module has come to keep since the save only where the save throws, and a
// number that is missing does not throw: it is counted with as NaN. So it is filled in here before core is asked.

import type { GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, continueRetired, createLog, encSim, initEncMech, initRunMech } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

type Mech = Record<string, Json>;

const isRecord = (j: Json | undefined): j is Mech => typeof j === "object" && j !== null && !Array.isArray(j);

/** What each module kept, and as at its start whatever it has come to keep since. */
const filled = (start: Mech | undefined, kept: Mech | undefined): Mech =>
  Object.fromEntries(Object.entries({ ...start, ...kept }).map(([id, now]) => {
    const fresh = start?.[id];
    return [id, isRecord(fresh) && isRecord(now) ? { ...fresh, ...now } : now];
  }));

/** The run as this build goes on with it, or null where it holds something the game no longer has. */
export function goOn(saved: GameState): GameState | null {
  try {
    const state = cloneState(saved);
    state.run.mech = filled(initRunMech(game, cloneState(state).run), state.run.mech);
    if (state.screen.screen === "encounter") {
      const es = encSim({ game, state: cloneState(state), log: createLog(false) });
      delete es.enc.mech;
      state.screen.enc.mech = filled(initEncMech(es), state.screen.enc.mech);
    }
    return continueRetired(game, state);
  } catch {
    return null;
  }
}
