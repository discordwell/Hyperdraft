// The words of a foe that stops the pass or turns the train round.

import type { FoeWord, FoeWordRow } from "./rows.ts";
import { foeWordToBuild } from "./rows.ts";

export const MOVE_WORDS: Readonly<Record<Extract<FoeWord, "freeze" | "turn">, FoeWordRow>> = {
  freeze: foeWordToBuild("freeze"),
  turn: foeWordToBuild("turn"),
};
