// A run an earlier build saved, as this one reads it. The game changes several times a day, and what the line and the
// gods keep grows with it, so a save from before a change lacks what came with it.

import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { continueRetired, createLog, encSim, gameForRun, initEncMech, initRunMech } from "../../../packages/core/src/index.ts";

type Fields = Record<string, unknown>;
const isFields = (x: unknown): x is Fields => typeof x === "object" && x !== null && !Array.isArray(x);

/** What the save holds, and beside it each thing it lacks as `fresh` has it, at any depth. */
function filled(fresh: unknown, saved: unknown): unknown {
  if (saved === undefined) return fresh;
  if (!isFields(fresh) || !isFields(saved)) return saved;
  const out: Fields = { ...saved };
  for (const [k, v] of Object.entries(fresh)) out[k] = filled(v, saved[k]);
  return out;
}

/**
 * The saved state with everything the modules of today keep: what the save has stands, and what it lacks is what a run,
 * and the fight it is in, would start with now. The modules start theirs on a copy, for the gods' start brings Bailiffs in.
 */
function grown(game: Game, saved: GameState): GameState {
  const out = structuredClone(saved);
  const run = initRunMech(game, out.run);
  if (run !== undefined) out.run.mech = filled(run, out.run.mech) as NonNullable<typeof out.run.mech>;
  if (out.screen.screen !== "encounter" || out.screen.enc.mech === undefined) return out;
  const copy = encSim({ game, state: structuredClone(out), log: createLog(false) });
  delete copy.enc.mech;
  const fight = initEncMech(copy);
  if (fight !== undefined) out.screen.enc.mech = filled(fight, out.screen.enc.mech) as NonNullable<typeof out.screen.enc.mech>;
  return out;
}

/** An earlier build's save, going on under this one; null where it holds a card, a part or a fight this one cannot show. */
export function goesOn(game: Game, saved: GameState): GameState | null {
  try {
    // On a board it goes on on that board.
    const under = gameForRun(game, saved.run);
    return continueRetired(under, grown(under, saved));
  } catch {
    return null;
  }
}
