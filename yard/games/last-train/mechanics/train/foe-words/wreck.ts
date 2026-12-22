// The words of a foe that takes a carriage off the train or calls another; and what a foe has of its own that its fall, or
// the fight's end, sets off.

import type { FoeTrait, FoeTraitRow, FoeWord, FoeWordRow } from "./rows.ts";
import { foeTraitToBuild, foeWordToBuild } from "./rows.ts";

export const WRECK_WORDS: Readonly<Record<Extract<FoeWord, "tip" | "cut" | "kick" | "call">, FoeWordRow>> = {
  tip: foeWordToBuild("tip"),
  cut: foeWordToBuild("cut"),
  kick: foeWordToBuild("kick"),
  call: foeWordToBuild("call"),
};

export const WRECK_TRAITS: Readonly<Record<Extract<FoeTrait, "mad" | "herd" | "calls" | "then">, FoeTraitRow>> = {
  mad: foeTraitToBuild("mad"),
  herd: foeTraitToBuild("herd"),
  calls: foeTraitToBuild("calls"),
  then: { says: ({ then }, nameOf) => `When it falls the fight goes on: ${nameOf(then!.foe)} comes in its place with ${then!.hp} health${then!.strength === undefined ? "" : ` and ${then!.strength} Strength`}.` },
};
