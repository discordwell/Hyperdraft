// The keepsakes the noise reads by id (A3 r1, part P-noise; the pool's synthesis section 9, B1.4-risk-relics): the
// eight noise keepsakes as core `RelicDef`s with no passives and their words from the numbers the noise reads
// (tuning.ts `NoiseKeepsakeTuning`; T10), and the noise's side of three of P-keepsakes's, Bottomless Sack, Night's Bargain
// and Echo Stone. Each is read where the skeleton's hook names it (content/pool/skeleton.ts `KEEPSAKE_POOL`,
// `noise@<point>`): `mark`, `arrivalFelled`, `actCount`, `told`, `ring` (mechanics/noise/index.ts).

import type { RelicDef, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { NOISE_TUNING, noiseNumber } from "./tuning.ts";

/** The noise keepsakes, by their skeleton key. */
export const NOISE_KEEPSAKE_KEYS = ["feltboots", "ropebell", "cloth", "loudhammer", "crackedbell", "listening", "toll", "felt"] as const;
export type NoiseKeepsake = (typeof NOISE_KEEPSAKE_KEYS)[number];

/** P-keepsakes's keepsakes whose noise side the noise reads by id. */
export type NoiseSide = "bottomless" | "bargain" | "echostone" | "mossy";

/** A keepsake's relic id: `delve_<key>`, as the skeleton names it. */
export const keepsakeId = (key: NoiseKeepsake | NoiseSide): RelicId => `delve_${key}` as RelicId;

/** Whether the run holds the keepsake. */
export const holds = (run: RunState, key: NoiseKeepsake | NoiseSide): boolean => run.relics.includes(keepsakeId(key));

const T = NOISE_TUNING;
// A3 r2 (the true-text K5): a level, as rule noise.level, Bottomless Sack and Night's Bargain say it.
const levels = (n: number): string => (n === 1 ? "a level" : `${noiseNumber(n)} levels`);

/** Each noise keepsake's name, rarity and words. The words say what the noise does with the number it reads. */
const WORDS: Readonly<Record<NoiseKeepsake, { readonly name: string; readonly rarity: "common" | "uncommon"; readonly says: string }>> = {
  feltboots: { name: "Felt Boots", rarity: "common", says: "In each fight, the dark must hear you one more time before anything wakes." },
  ropebell: { name: "Rope and Bell", rarity: "uncommon", says: `Each foe your noise woke pays ${T.ropeOre} ore of this place's metal when you win the fight.` },
  // A4 r2 integrator (2026-12-19, LN443, LN448): it said "your cards", and every ring stays in its fight (`hear`'s
  // `rung`), a keepsake's (Double Hook's, Pick Strap's loose ore) as well as a card's.
  cloth: { name: "Sacking Cloth", rarity: "uncommon", says: `Dug ore's noise carries ${["not at all", "half as loud", "as loud"][T.clothHalves]} to the act's later fights. What rings, card or keepsake, does not carry.` },
  loudhammer: { name: "Loud Hammer", rarity: "uncommon", says: `Each time the dark hears you, gain ${T.loudGuard} Guard.` },
  crackedbell: { name: "Cracked Bell", rarity: "uncommon", says: `Each time the dark hears you, every foe gains ${T.bellCracks} Cracks.` },
  listening: { name: "Listening Stick", rarity: "uncommon", says: `Everything the dark wakes comes ${levels(T.stickLower)} lighter. One at the first level has ${(T.hpPerLevel * T.stickLower) / 100}% less health.` },
  // A3 r2 (the true-text K5): a level, as rule noise.level and the other keepsakes say it.
  toll: { name: "Toll Jar", rarity: "uncommon", says: `Each fight you win pays ${T.tollGold} gold per foe your noise woke, and ${T.tollGold} more for each level heavier.` },
  // A4 r2 integrator (2026-12-19, LN443, LN448): it said "cards", and `workNoise` hears no ring in such a Work, a
  // keepsake's (Double Hook's, Pick Strap's loose ore) as well as a card's.
  felt: { name: "Rings of Felt", rarity: "uncommon", says: `Each Work makes ${T.feltLess} noise less. With a Muffle laid, no card or keepsake rings.` },
};

/** The relic a noise keepsake makes: its id, name, rarity and words (core `RelicDef.says`), no passives. */
export const noiseKeepsake = (key: NoiseKeepsake): RelicDef => ({ id: keepsakeId(key), name: WORDS[key].name, rarity: WORDS[key].rarity, passives: { triggers: [], statics: [] }, says: WORDS[key].says });

/** The eight, in the skeleton's order. content/keepsakes/index.ts joins them into the pack's keepsakes. */
export const NOISE_KEEPSAKES: readonly RelicDef[] = NOISE_KEEPSAKE_KEYS.map(noiseKeepsake);
