// Lab module (one-tuning, 2026-12-08): the dials of games.ts as named Game exports, for the strategy lab's workers,
// which load a game by module and export name.
import { DIALS, dialGame } from "./games.ts";
import type { Game } from "../../packages/core/src/index.ts";

export const xl: Game = dialGame("xl");
export const plainstart: Game = dialGame("plainstart");
/** Extra loose with the Grit study's lab relics. */
export const xlgrit: Game = dialGame("xl", "two", true);
export const dutch_gain1: Game = dialGame("dutch_gain1");
export const dutch_cost1: Game = dialGame("dutch_cost1");
export const dutch_both: Game = dialGame("dutch_both");
export const dtr1: Game = dialGame("dtr1");
export const dtr_cost2: Game = dialGame("dtr_cost2");
export const v1a: Game = dialGame("v1a");
export const v1b: Game = dialGame("v1b");
export const v1c: Game = dialGame("v1c");
export const jimmy3: Game = dialGame("jimmy3");
export const v2a: Game = dialGame("v2a");
export const v2b: Game = dialGame("v2b");
export const v3: Game = dialGame("v3");
export const midstart: Game = dialGame("midstart");
export const v4: Game = dialGame("v4");
export const nodouble: Game = dialGame("nodouble");
export const v5: Game = dialGame("v5");
export const all: Record<string, Game> = Object.fromEntries(Object.keys(DIALS).map((k) => [k, dialGame(k)]));
