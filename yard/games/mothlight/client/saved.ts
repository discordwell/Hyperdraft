// A run an earlier build saved, opened by this one. The game changes several times a day while somebody is in a run.

import type { GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, continueRetired, createLog, encSim, initEncMech, initRunMech } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

type Mech = Readonly<Record<string, Json>>;

/** What each module kept, and at its start whatever it has come to keep since the save. */
const filled = (start: Mech | undefined, kept: Mech | undefined): Mech =>
  Object.fromEntries(Object.entries({ ...start, ...kept }).map(([id, now]) => [id, isRecord(start?.[id]) && isRecord(now) ? { ...start[id], ...now } : now]));
const isRecord = (j: Json | undefined): j is { [k: string]: Json } => typeof j === "object" && j !== null && !Array.isArray(j);

/** The run as this build goes on with it, or null where it holds something the game no longer has. */
export function goOn(saved: GameState): GameState | null {
  try {
    const state = cloneState(saved);
    state.run.mech = { ...filled(initRunMech(game, state.run), state.run.mech) };
    if (state.screen.screen === "encounter") {
      const start = initEncMech(encSim({ game, state: cloneState(state), log: createLog(false) }));
      state.screen.enc.mech = { ...filled(start, state.screen.enc.mech) };
    }
    return continueRetired(game, state);
  } catch {
    return null;
  }
}
