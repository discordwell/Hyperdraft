// What meets a hit: a foe that has something of its own against one (it is in the air, or it pricks), and a foe's own hit
// that goes on through the train (types.ts `THROUGH`).

import { THROUGH } from "../../types.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";
import { foeTraitToBuild } from "./rows.ts";
import { notBuilt } from "../rows.ts";

export const HURT_TRAITS: Readonly<Record<Extract<FoeTrait, "air" | "pricks">, FoeTraitRow>> = {
  air: foeTraitToBuild("air"),
  pricks: foeTraitToBuild("pricks"),
};

/** A word on a foe's attack beside the carriage it is aimed at: what the intent says after "Hits for 9 on your front carriage". */
export type HitWordRow = { readonly says: () => string; readonly unbuilt?: true };
export const HIT_WORDS: Readonly<Record<typeof THROUGH, HitWordRow>> = {
  through: { says: () => notBuilt(THROUGH), unbuilt: true },
};
