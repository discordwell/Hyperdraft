// The words of a foe whose hit is counted by something: your carriages, its own kind, or your money.

import type { FoeWord, FoeWordRow } from "./rows.ts";
import { foeWordToBuild } from "./rows.ts";

export const HURT_WORDS: Readonly<Record<Extract<FoeWord, "bill" | "pack" | "rob">, FoeWordRow>> = {
  bill: foeWordToBuild("bill"),
  pack: foeWordToBuild("pack"),
  rob: foeWordToBuild("rob"),
};
