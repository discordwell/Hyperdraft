// What meets a hit: a foe that has something of its own against one (it is in the air, or it pricks), and a foe's own hit
// that goes on through the train (types.ts `THROUGH`). One whose Strength no Block stops (hits.ts `carHit`). And one that
// has no hit of its own.

import { THROUGH } from "../../types.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";

export const HURT_TRAITS: Readonly<Record<Extract<FoeTrait, "air" | "pricks" | "flees" | "past">, FoeTraitRow>> = {
  air: { says: () => "It is in the air: a card you play deals it half its damage, rounded down. Your carriages hit it in full." },
  pricks: { says: (d) => `It pricks: each time you hit it, with a card or a carriage, you lose ${d.pricks} health. Your Block doesn't stop it.` },
  flees: { says: () => "It hits nobody, and won't fight alone: once every other foe is down, it leaves." },
  past: { says: () => "What its Strength adds to a hit gets past your Block.", more: () => "So the longer the fight, the more of each hit gets through. If the hit is on a carriage, that much is enough to destroy it." },
};

/** A word on a foe's attack beside the carriage it is aimed at: what the intent says after "Hits for 9 on your front carriage". */
export type HitWordRow = { readonly says: () => string };
export const HIT_WORDS: Readonly<Record<typeof THROUGH, HitWordRow>> = {
  through: { says: () => "what it can't take goes on to the next one" },
};
