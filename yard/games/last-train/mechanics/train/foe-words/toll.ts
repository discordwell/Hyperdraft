// The words of a foe that takes something from Daisy: health for each of your carriages or of its own kind, your money, or
// half the boiler.

import type { FoeWord, FoeWordRow } from "./rows.ts";
import { foeWordToBuild } from "./rows.ts";

export const TOLL_WORDS: Readonly<Record<Extract<FoeWord, "bill" | "pack" | "rob" | "halve">, FoeWordRow>> = {
  bill: foeWordToBuild("bill"),
  pack: foeWordToBuild("pack"),
  rob: foeWordToBuild("rob"),
  halve: foeWordToBuild("halve"),
};
