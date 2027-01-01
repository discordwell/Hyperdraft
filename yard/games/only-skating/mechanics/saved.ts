// A fight an earlier build saved, with what the game keeps today and did not keep then (T7, 2026-12-23).
//
// Core's `continueRetired` starts a missing field anew only where the state cannot be shown or one of the actions open
// now throws. A field first read some turns on (`did`, the count of her tricks by kind, read at a landing that has a
// trick in it) passes that, and the fight throws later: so what a fight keeps is made whole here, before core reads it.

import type { CardUid, Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, enemyDef, enemyMaxHp, gameForRun, initEncMech } from "../../../packages/core/src/index.ts";
import { mealsLeft } from "./line/company.ts";
import { receiverOf } from "./line/park.ts";
import { lineTuning } from "./line/tuning.ts";
import type { Bar, DebtState, LineState } from "./types.ts";
import { DEBT, LINE } from "./types.ts";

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

/** The health the last boss stood up with, one part after another, until 2026-12-31: from then on it has one bar. */
const PARTS_WERE = { regular: [300, 400, 550, 750], hard: [600, 900, 1300, 1900] } as const;
type InParts = Omit<LineState, "seized"> & { rising?: boolean; downs?: number; tolls?: unknown; struck?: number; seized: (LineState["seized"][number] & { readonly since?: number })[] };

/**
 * A fight saved with the last boss out while it still got up again: it has as much of its one bar left as it had of all its
 * parts together, whoever stood beside it is gone, the cards it kept are in her discard pile, and it asks for nothing.
 */
function oneBar(game: Game, state: GameState): GameState {
  const id = receiverOf(game), here = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
  const old = here(state)?.mech?.[LINE] as unknown as InParts | undefined;
  if (old?.rising === undefined || old.receiver !== true || here(state)!.enemies.every((e) => e.enemy !== id)) return state;
  const out = cloneState(state), enc = here(out)!, line = enc.mech![LINE] as unknown as InParts, debt = enc.mech![DEBT] as unknown as DebtState | undefined;
  const it = enc.enemies.find((e) => e.enemy === id)!, parts = PARTS_WERE[out.run.difficulty === "hard" ? "hard" : "regular"], all = (of: readonly number[]): number => of.reduce((n, x) => n + x, 0);
  const had = (it.hp + all(parts.slice(1 + (line.downs ?? 0)))) / all(parts);
  it.maxHp = enemyMaxHp(game, out.run, enemyDef(game.content, it.enemy));
  it.hp = Math.max(1, Math.min(it.maxHp, Math.round(it.maxHp * had)));
  enc.enemies = [it];
  if (debt !== undefined) debt.standing = [];
  const kept = line.seized.filter((x) => x.since !== undefined).map((x) => x.uid as CardUid);
  enc.piles.exhausted = enc.piles.exhausted.filter((uid) => !kept.includes(uid));
  enc.piles.discard.push(...kept);
  line.seized = line.seized.filter((x) => x.since === undefined);
  delete line.rising;
  delete line.downs;
  delete line.tolls;
  delete line.struck;
  return out;
}

/** A fight saved while two Bailiffs still sat on the Last Park's rails (until 1 January 2027): they are gone, and whoever else stood there stands there. */
function railsEmpty(state: GameState): GameState {
  const sat = (e: { readonly enemy: string }): boolean => e.enemy === "rails_bailiff";
  if (state.screen.screen !== "encounter" || !state.screen.enc.enemies.some(sat)) return state;
  const out = cloneState(state);
  if (out.screen.screen === "encounter") out.screen.enc.enemies = out.screen.enc.enemies.filter((e) => !sat(e));
  return out;
}

/** The saved state as this build keeps it: its worms' meals, and its fight's own state whole, or as it was where the fight cannot be started here (core refuses that one). */
export function wholeSave(game: Game, saved: GameState): GameState {
  const state = oneBar(game, wormsNow(game, railsEmpty(saved)));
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
