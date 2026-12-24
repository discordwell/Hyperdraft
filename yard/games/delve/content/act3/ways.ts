// The King is the last foe of every run, and a run meets him one of three ways (2026-12-24, as asked): behind his men, in
// a house that walks, or in gold. Which one is drawn as the run begins (core run/deal.ts: the way met longest ago first),
// and every map of the run shows it at its foot. A run saved before there were three goes on to the first.

import type { CaseId } from "../../../../packages/core/src/index.ts";
import { act3FightId } from "./fights.ts";

export type KingsWay = "men" | "house" | "gold";
export type KingComes = {
  readonly way: KingsWay;
  readonly fight: CaseId;
  /** What whoever points at him on a map reads: where he waits, and what his fight goes by. */
  readonly says: string;
};

/** How he comes, behind his name: "The King in gold". */
export const HE_COMES: Readonly<Record<KingsWay, string>> = { men: "behind his men", house: "in his house", gold: "in gold" };

/**
 * THE WAYS A NEW RUN DRAWS FROM. A way stands in this list from the day its fight plays. Until then only its own page
 * opens it (`?variant=king-house`, `?variant=king-gold`).
 */
export const KINGS_DRAWN: readonly ["men", ...KingsWay[]] = ["men", "house", "gold"];

/** Every way there is, drawn or not. */
export const KING_COMES: readonly KingComes[] = [
  { way: "men", fight: act3FightId(20), says: "He waits at the bottom behind his men, and each turn he takes the card that hurt most." },
  { way: "house", fight: act3FightId(308), says: "He waits at the bottom in a house that walks: each turn it steps on two of your blocks, and a wall that holds makes it fall over." },
  { way: "gold", fight: act3FightId(309), says: "He waits at the bottom in gold: a hit for less than the number on it comes off the number and does him no harm, and he hits as hard as what is left." },
];
