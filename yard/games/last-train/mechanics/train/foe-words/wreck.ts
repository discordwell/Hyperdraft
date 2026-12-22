// The words of a foe that takes a carriage off the train, halves the boiler, or calls another.

import type { FoeWord, FoeWordRow } from "./rows.ts";
import { foeWordToBuild } from "./rows.ts";

export const WRECK_WORDS: Readonly<Record<Extract<FoeWord, "tip" | "cut" | "kick" | "call" | "halve">, FoeWordRow>> = {
  tip: foeWordToBuild("tip"),
  cut: foeWordToBuild("cut"),
  kick: foeWordToBuild("kick"),
  call: foeWordToBuild("call"),
  halve: foeWordToBuild("halve"),
};
