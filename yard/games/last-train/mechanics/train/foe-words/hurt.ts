// What meets a hit: a foe that has something of its own against one (it is in the air, it pricks, or it clings to the
// carriage it stands on), and a foe's own hit
// that goes on through the train (types.ts `THROUGH`).

import { THROUGH } from "../../types.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";

export const HURT_TRAITS: Readonly<Record<Extract<FoeTrait, "air" | "pricks" | "clings" | "pace">, FoeTraitRow>> = {
  pace: { says: () => "It keeps pace: each time you Highball or go Wide open, it moves once more that turn." },
  air: { says: () => "It is in the air: a card you play deals it half its damage, rounded down. Your carriages hit it in full." },
  pricks: { says: (d) => `It pricks: each time you hit it, with a card or a carriage, you lose ${d.pricks} health. Your Block doesn't stop it.` },
  clings: { says: () => "While it stands on a carriage, a card you play can't take its last health. Your carriages can." },
};

/** A word on a foe's attack beside the carriage it is aimed at: what the intent says after "Hits for 9 on your front carriage". */
export type HitWordRow = { readonly says: () => string };
export const HIT_WORDS: Readonly<Record<typeof THROUGH, HitWordRow>> = {
  through: { says: () => "what it can't take goes on to the next one" },
};
