// A fight an earlier build saved, with what the game keeps today and did not keep then (T7, 2026-12-23).
//
// Core's `continueRetired` starts a missing field anew only where the state cannot be shown or one of the actions open
// now throws. A field first read some turns on (`did`, the count of her tricks by kind, read at a landing that has a
// trick in it) passes that, and the fight throws later: so what a fight keeps is made whole here, before core reads it.

import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, gameForRun, initEncMech } from "../../../packages/core/src/index.ts";
import { mealsLeft } from "./line/company.ts";
import { lineTuning } from "./line/tuning.ts";
import type { Bar } from "./types.ts";
import { LINE } from "./types.ts";

/** A meal kept by the eaten card's place in the deck, which it has left, and not by the card it was: the builds of 2026-12-23 wrote it so. */
const byPlace = (meal: Json): boolean => isFields(meal) && typeof meal["card"] === "number";

/** What an earlier build kept of whoever came up with her, as this one keeps it: that one had the symbols of all the worms ever ate, in one sum, or its meals by place, whose names nobody knows any more. */
function companyNow(game: Game, was: Json | undefined): Json | undefined {
  if (!isFields(was)) return was;
  if (Array.isArray(was["meals"])) return { ...was, meals: was["meals"].map((m: Json) => (byPlace(m) ? { ...(m as Fields), card: null } : m)) };
  if (was["meals"] !== undefined || !isFields(was["eaten"])) return was;
  const { eaten, ...rest } = was;
  return { ...rest, meals: mealsLeft(eaten as unknown as Bar, lineTuning(game).parts.wormMeals) as unknown as Json };
}

/** The saved state with the worms' meals as this build keeps them, in the run and in the fight she is in. */
function wormsNow(game: Game, state: GameState): GameState {
  const [run, fight] = [state.run.mech?.[LINE], state.screen.screen === "encounter" ? state.screen.enc.mech?.[LINE] : undefined];
  const old = (at: Json | undefined): boolean => {
    const company = isFields(at) ? at["company"] : undefined;
    return isFields(company) && (Array.isArray(company["meals"]) ? company["meals"].some(byPlace) : company["meals"] === undefined);
  };
  if (!old(run) && !old(fight)) return state;
  const out = cloneState(state);
  for (const mech of [out.run.mech, out.screen.screen === "encounter" ? out.screen.enc.mech : undefined] as (Record<string, Json> | undefined)[]) {
    const at = mech?.[LINE];
    if (mech !== undefined && old(at)) mech[LINE] = { ...(at as Fields), company: companyNow(game, (at as Fields)["company"])! };
  }
  return out;
}

type Fields = Readonly<Record<string, Json>>;
const isFields = (x: Json | undefined): x is Fields => typeof x === "object" && x !== null && !Array.isArray(x);

/** `was` with every field of `start` it lacks, at any depth. What it has stays. */
function whole(was: Json | undefined, start: Json): Json {
  if (was === undefined) return start;
  if (!isFields(was) || !isFields(start)) return was;
  return { ...was, ...Object.fromEntries(Object.entries(start).map(([k, v]) => [k, whole(was[k], v)])) };
}

/** The saved state as this build keeps it: its worms' meals, and its fight's own state whole, or as it was where the fight cannot be started here (core refuses that one). */
export function wholeSave(game: Game, saved: GameState): GameState {
  const state = wormsNow(game, saved);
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
