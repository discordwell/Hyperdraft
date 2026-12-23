// A fight an earlier build saved, with what the game keeps today and did not keep then (T7, 2026-12-23).
//
// Core's `continueRetired` starts a missing field anew only where the state cannot be shown or one of the actions open
// now throws. A field first read some turns on (`did`, the count of her tricks by kind, read at a landing that has a
// trick in it) passes that, and the fight throws later: so what a fight keeps is made whole here, before core reads it.

import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, gameForRun, initEncMech } from "../../../packages/core/src/index.ts";

type Fields = Readonly<Record<string, Json>>;
const isFields = (x: Json | undefined): x is Fields => typeof x === "object" && x !== null && !Array.isArray(x);

/** `was` with every field of `start` it lacks, at any depth. What it has stays. */
function whole(was: Json | undefined, start: Json): Json {
  if (was === undefined) return start;
  if (!isFields(was) || !isFields(start)) return was;
  return { ...was, ...Object.fromEntries(Object.entries(start).map(([k, v]) => [k, whole(was[k], v)])) };
}

/** The saved state with its fight's own state whole; the same state out of a fight, or where the fight cannot be started here (core refuses that one). */
export function wholeFight(game: Game, state: GameState): GameState {
  if (state.screen.screen !== "encounter" || state.screen.enc.mech === undefined) return state;
  const out = cloneState(state);
  if (out.screen.screen !== "encounter") return state;
  try {
    const es = encSim({ game: gameForRun(game, state.run), state: cloneState(state), log: createLog(false) });
    delete es.enc.mech;
    out.screen.enc.mech = whole(state.screen.enc.mech, initEncMech(es) ?? {}) as Record<string, Json>;
  } catch {
    return state;
  }
  return out;
}
