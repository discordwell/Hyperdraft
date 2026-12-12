// The probe pack's relics (T4 unit pack): the ten trophies of synthesis 7.3 and 5, with their names and words. Their
// passives are empty: the modules read each by its id (keys.ts `trophyId`) at named points, the pen the first seven and
// the dare the three on the risk (types.ts `TrophyKey`, `PressRules`).
//
// Core renders a relic's words from its passives, or from its `says` where the pack writes it (core content.ts
// `RelicDef.says`, built for ask T4-relic-words in T5 r3): a trophy a module reads by id says its words from here.
//
// Rarity is this seat's draft (A3 sets the game's): the limit lifters and Mixed Bag rare or uncommon, each route's
// feeder and the Stunt Mat common. No trophy is a boss's: the probe has one act, and its boss ends the run.

import type { RelicDef, RelicRarity } from "../../../packages/core/src/index.ts";
import type { ThingClass, TrophyKey } from "../mechanics/types.ts";
import { CLASSES, TROPHY_KEYS } from "../mechanics/types.ts";
import { PEN_TUNING } from "../mechanics/pen/tuning.ts";
import { trophyId } from "./keys.ts";

/** A trophy's name, its words as a player reads them, and its rarity. */
export type Trophy = { readonly name: string; readonly says: string; readonly rarity: Exclude<RelicRarity, "boss" | "fence"> };

const CLASS_WORD: Readonly<Record<ThingClass, string>> = { safe: "Safe", euclid: "Euclid", keter: "Keter" };
/** The Tally Stick's days by class, as the pack's tuning states them. */
const tally = CLASSES.map((c) => `${CLASS_WORD[c]} ${PEN_TUNING.tallyStick[c]}`).join(", ");

export const TROPHIES: Readonly<Record<TrophyKey, Trophy>> = {
  // 7.3: lift a limit of the pen, each keeping a price.
  ceiling: {
    name: "The One with the High Ceiling",
    // What walks out calms as a burst's does (press.ts `letOut`; T7 r5, 2026-12-12: with its Fright kept it ran back in at
    // the next press, the relapse LN156 took off the burst).
    says: "The pen never bursts: what the bars cannot hold stays in, keeps its moves and rattles twice as hard. A pen short of what it holds cannot be shut, and when its last bar is gone, everything in it walks out, back down to half its nerve.",
    rarity: "rare",
  },
  // Said as the press does it (the first-timer, T7 r4, 2026-12-12): "your last is one louder" read as the last card's own
  // Loud, so a lone quiet card was expected to frighten no one, and its Fright landed on every loose thing as the turn ended.
  indoor: { name: "Indoor Voice", says: `Your first card each turn makes no noise. If you played a card this turn, every loose thing takes ${PEN_TUNING.indoorLast} more Fright as you end it.`, rarity: "uncommon" },
  padlock: { name: "The Old Padlock", says: "The first door you shut each fight leaves its bars standing.", rarity: "uncommon" },
  // 7.3: feed a route's count and never hand it over (Nan's three things, one a route).
  tally_stick: { name: "The Tally Stick", says: `Each thing you shut in chalks days on the door by its class: ${tally}.`, rarity: "common" },
  biscuit: { name: "The Biscuit Tin", says: "The first prize you put in the pot each fight counts twice.", rarity: "common" },
  bullhorn: { name: "The Bullhorn", says: "The first Hype you gain each fight counts twice.", rarity: "common" },
  // 5: on the risk.
  stunt_mat: { name: "Stunt Mat", says: "The first forfeit each fight costs nothing.", rarity: "common" },
  double: { name: "Double or Nothing", says: "A dare you win pays twice.", rarity: "uncommon" },
  pleaser: { name: "Crowd Pleaser", says: "At the start of your turn, each open dare frightens every loose thing by 1.", rarity: "uncommon" },
  // 7.3: what pays for variety (L28).
  mixed_bag: { name: "Mixed Bag", says: "A cell of two kinds or more pays double.", rarity: "rare" },
};

/** The relic a trophy makes: `beast_<key>`, its name, rarity and words (core `RelicDef.says`), no passives. */
export const relicDefOf = (k: TrophyKey): RelicDef => ({ id: trophyId(k), name: TROPHIES[k].name, rarity: TROPHIES[k].rarity, passives: { triggers: [], statics: [] }, says: TROPHIES[k].says });

/** The ten, in types.ts's order. */
export const RELICS: readonly RelicDef[] = TROPHY_KEYS.map(relicDefOf);
