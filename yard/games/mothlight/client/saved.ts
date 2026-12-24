// A run an earlier build saved, opened by this one. The game changes several times a day while somebody is in a run.

import type { GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, continueRetired, createLog, encSim, initEncMech, initRunMech } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { lanternOf } from "../mechanics/wick.ts";

type Mech = Readonly<Record<string, Json>>;

/** What each module kept, and at its start whatever it has come to keep since the save. */
const filled = (start: Mech | undefined, kept: Mech | undefined): Mech =>
  Object.fromEntries(Object.entries({ ...start, ...kept }).map(([id, now]) => [id, isRecord(start?.[id]) && isRecord(now) ? { ...start[id], ...now } : now]));
const isRecord = (j: Json | undefined): j is { [k: string]: Json } => typeof j === "object" && j !== null && !Array.isArray(j);

/** A purse of no more than this is buttons, whatever the run says of itself. */
const A_PURSE = 30;

/**
 * A run that was paid in gold goes on with buttons, ten gold to one, and so does the shop it stands in. On 2026-12-23 a won
 * fight dropped the mark that says which it is, so a run without it that holds few is paid in buttons, and so is its shop.
 */
function inButtons({ run, screen }: GameState): void {
  if (lanternOf(run).money !== undefined || run.gold <= A_PURSE) return;
  const ten = (gold: number): number => Math.ceil(gold / 10);
  run.gold = ten(run.gold);
  if (screen.screen !== "fence") return;
  const { stock } = screen;
  for (const thing of [...stock.cards, ...stock.relics]) (thing as { price: number }).price = ten(thing.price);
  (stock as { removalPrice: number }).removalPrice = ten(stock.removalPrice);
}

/** The run as this build goes on with it, or null where it holds something the game no longer has. */
export function goOn(saved: GameState): GameState | null {
  try {
    const state = cloneState(saved);
    inButtons(state);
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
