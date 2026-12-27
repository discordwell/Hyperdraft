// How far a count of this turn has come, said in the words of the card that goes by it: "twice if a carriage has repeated
// this turn (3 so far)". Regression (the page held against the rules, 26 December 2026): Trip Hammer, Crankshaft and Milk
// Run go by counts that stood nowhere on it.

import type { TrainCtx } from "../types.ts";
import { newChain } from "./run.ts";
import type { Face } from "./rows.ts";
import { tallyRow } from "./table.ts";

/** Those that only the card's own carriage has: a card in the hand has none yet. */
const OWN = ["repeatsSince", "ownRepeats"] as const;
const TURNS = [...OWN, "repeatsTurn", "frontRepeats", "drawnPast"] as const;

/** Each by what it has come to, for a card that can read it where it is. */
export type SoFar = { readonly [k in (typeof TURNS)[number]]?: number };

/** `flatcar`: where the card stands or is laid; null in the hand. */
export function soFar(ctx: TrainCtx, card: number, flatcar: number | null): SoFar {
  const at = flatcar === null ? ({ face: "played", card, target: null } as const) : ({ face: "coupled", card, flatcar, activated: false, by: null, root: card, heard: false } as const);
  const d = { at, chain: newChain("hand"), about: null, dealt: 0, took: 0 };
  return Object.fromEntries(TURNS.filter((k) => flatcar !== null || !(OWN as readonly string[]).includes(k)).map((k) => [k, tallyRow(k).reads(ctx, d)]));
}

/** What a count is called in a side's words: "if a carriage has repeated this turn", "repeat this turn". */
function names(k: keyof SoFar, face: Face): readonly string[] {
  const { asks, each } = tallyRow(k);
  return [asks(1, face), ...(typeof each === "string" ? [each] : [])];
}

/** The words of a side with each of these counts after its name. */
export function withSoFar(words: string, face: Face, counts: SoFar | undefined): string {
  if (counts === undefined) return words;
  const called = new Map(TURNS.flatMap((k) => names(k, face).map((name) => [name, counts[k]] as const)));
  return words.replace(new RegExp([...called.keys()].join("|"), "g"), (name) => (called.get(name) === undefined ? name : `${name} (${called.get(name)} so far)`));
}
