// The slice's keepsakes (T4 unit pool, round 1, 2026-12-19; docs/yard/pelagic/mechanic/synthesis.md 8.3; LN2063a,
// LN2079): the twelve named ones (ten of the pool and the two bosses' own), the ten more 8.3 asks and Gizzard Stone,
// each naming one
// rule of the fall, Shoal, Vent, ink or a colour. A keepsake is a relic whose `mech` is its rule (mechanics/types.ts
// `KeepsakeData`); the pack builds each relic as the fixture does, with no passives.
//
// The ten new rules are not yet in the contract's closed `KeepsakeRule`: `PoolKeepsakeRule` holds them, and the
// integrator joins them (types.ts, data.ts `KEEPSAKES_FALL`, words.ts, value.ts, terms.ts, and each reading site
// below). Each is read at one place the fall already has:
//
// | Keepsake      | Rule            | Read where                                                                    |
// |---------------|-----------------|-------------------------------------------------------------------------------|
// | Cracked Jar   | `tendMore`      | round.ts, a tend: the follower's Tend and n more                              |
// | Picked Bones  | `deathsFeed`    | floor.ts `followerDies`: each of her followers has n more Rich                |
// | Bright Pebble | `fryAtStart`    | turn.ts `fallTurnStart` on turn 1: n fry join                                 |
// | Pearl Shell   | `twoColours`    | turn.ts `fallTurnStart`: two or more colours among her sources, put n in      |
// | Jawbone       | `gulpMore`      | floor.ts `gulpMore`: every gulp takes up to n more, a strike's or a card's    |
// | Sea Glass     | `shoalVent`     | round.ts, beside the `shoalStrike` triggers: `least` or more struck, Vent n   |
// | Crab Claw     | `theirDeadMine` | floor.ts `foeSinks`: a foe's death is put down by her                         |
// | Cuttlebone    | `inkedVent`     | round.ts `fallTurnEnd`, after the floor's own: a turn she inks (flag taken, or given), Vent n |
// | Sunken Log    | `eatMore`       | round.ts, an eater: the tuning's `eat` and n more (payload.ts's forecast too) |
// | Pumice        | `ventKin`       | cardop.ts `vent`: when a Vent takes any food, each kin takes n                |
// | Gizzard Stone | `gulpAny`       | round.ts `beforeBlocks`: Gulp on a guard, an eat and a tend too, after the strikers' |
//
// Their words go in words.ts `keepsakeText` and their roles in terms.ts `keepsakeRoles`, beside the named twelve's: the
// result of this unit names each. The file imports no value but types.ts's two module ids, so mechanics (data.ts's list
// of the fall's rules) may import it without a cycle.

import type { ActNo, RelicDef } from "../../../packages/core/src/index.ts";
import type { KeepsakeData, KeepsakeRule } from "../mechanics/types.ts";
import { FALL, INK } from "../mechanics/types.ts";

/** The eleven rules the pool adds to the contract's `KeepsakeRule` (8.3). Every field beside `k` is a whole number (data.ts). */
export type PoolKeepsakeRule =
  | { readonly k: "tendMore"; readonly n: number } // Cracked Jar
  | { readonly k: "deathsFeed"; readonly n: number } // Picked Bones
  | { readonly k: "fryAtStart"; readonly n: number } // Bright Pebble
  | { readonly k: "twoColours"; readonly n: number } // Pearl Shell
  | { readonly k: "gulpMore"; readonly n: number } // Jawbone
  | { readonly k: "shoalVent"; readonly least: number; readonly n: number } // Sea Glass
  | { readonly k: "theirDeadMine" } // Crab Claw
  | { readonly k: "inkedVent"; readonly n: number } // Cuttlebone
  | { readonly k: "eatMore"; readonly n: number } // Sunken Log
  | { readonly k: "ventKin"; readonly n: number } // Pumice
  | { readonly k: "gulpAny" }; // Gizzard Stone

/** The contract's rule with the ten joined (types.ts `KeepsakeRule` holds both). */
export type SliceKeepsakeRule = KeepsakeRule | PoolKeepsakeRule;
/** A keepsake's data once the ten are joined: the fall reads every new rule. */
export type SliceKeepsakeData = KeepsakeData | { readonly [FALL]: PoolKeepsakeRule };

/** Their kinds, for data.ts `KEEPSAKES_FALL`. */
export const POOL_KEEPSAKE_KINDS: readonly PoolKeepsakeRule["k"][] = ["tendMore", "deathsFeed", "fryAtStart", "twoColours", "gulpMore", "gulpAny", "shoalVent", "theirDeadMine", "inkedVent", "eatMore", "ventKin"];

/**
 * A keepsake as the pack keys it, as cards.ts `NamedCard` is a card: its name, rarity and rule; a boss's own names the act
 * of its boss (keys.ts `FIGHTS`), whose reward alone offers it (core `RelicDef.acts`; the integrator's open item 4).
 */
export type NamedKeepsake = { readonly name: string; readonly rarity: RelicDef["rarity"]; readonly data: SliceKeepsakeData; readonly act?: ActNo };

const fallRule = (rule: SliceKeepsakeRule): SliceKeepsakeData => ({ [FALL]: rule }) as SliceKeepsakeData;

/**
 * The relic's fields beside its `mech` that core reads itself: Mussel Shell's most health is core's `maxHp`, added as the
 * keepsake is given (no module reads a run's most health). The pack and the tests' fixture build each keepsake with it.
 */
export function keepsakeCore(data: SliceKeepsakeData): Pick<RelicDef, "maxHp"> {
  const rule = FALL in data ? data[FALL] : null;
  return rule !== null && rule.k === "mostHealth" ? { maxHp: rule.n } : {};
}

/** The twelve named (8.3; keys.ts `KEEPSAKES` and `BOSS_KEEPSAKES`), with the rules the fixture holds. */
export const NAMED_KEEPSAKES: Readonly<Record<string, NamedKeepsake>> = {
  "glass-bottle": { name: "Glass Bottle", rarity: "common", data: fallRule({ k: "firstDeathFeeds", n: 3 }) },
  "mussel-shell": { name: "Mussel Shell", rarity: "common", data: fallRule({ k: "mostHealth", n: 6 }) },
  "old-shell": { name: "Old Shell", rarity: "uncommon", data: { [INK]: { k: "oldShell" } } },
  squirt: { name: "Squirt", rarity: "uncommon", data: { [INK]: { k: "squirt", n: 1 } } },
  "comb-of-light": { name: "Comb of Light", rarity: "uncommon", data: fallRule({ k: "combOfLight", n: 1 }) },
  "shark-tooth": { name: "Shark Tooth", rarity: "uncommon", data: fallRule({ k: "firstStrikerThrough" }) },
  // The owner, 2026-12-21: "All followers gain Gulp 2.", his whole sentence. It once spelled Gulp out (eating did not
  // rest, and strikers and guards ate up to 2 as they acted) and doubled the hunt's Eats; with the keyword alone the
  // doubled Eats left it worth nothing over 400 Hard fights, so they went too.
  "hollow-stone": { name: "Hollow Stone", rarity: "rare", data: fallRule({ k: "hollowStone", gulp: 2 }) },
  "warm-stone": { name: "Warm Stone", rarity: "rare", data: fallRule({ k: "ventMore", n: 1 }) },
  "lantern-shard": { name: "Lantern Shard", rarity: "rare", data: fallRule({ k: "shoalMore", n: 2 }) },
  blot: { name: "Blot", rarity: "rare", data: fallRule({ k: "blot" }) },
  // Broadbill's at Act 1's boss, Auntie Glim's at Act 2's (synthesis 8.3: "Bill Chip (Broadbill's)").
  "boss-1-keepsake": { name: "Bill Chip", rarity: "boss", data: fallRule({ k: "firstStrikerFight", power: 2 }), act: 1 },
  "boss-2-keepsake": { name: "Scrap of Glim's Light", rarity: "boss", data: fallRule({ k: "alwaysGlow" }), act: 2 },
};

/** The ten more (8.3): four common, four uncommon, two rare; and Gizzard Stone, uncommon: the pool of twenty-one is 6, 9 and 6. */
export const POOL_KEEPSAKES: Readonly<Record<string, NamedKeepsake>> = {
  // The fall: Tend pays more (Heat's waiters).
  "cracked-jar": { name: "Cracked Jar", rarity: "common", data: fallRule({ k: "tendMore", n: 1 }) },
  // The fall: every loss feeds a little, where Glass Bottle feeds the first a lot.
  "picked-bones": { name: "Picked Bones", rarity: "common", data: fallRule({ k: "deathsFeed", n: 1 }) },
  // Shoal: a fry waiting on the floor when each fight opens.
  "bright-pebble": { name: "Bright Pebble", rarity: "common", data: fallRule({ k: "fryAtStart", n: 1 }) },
  // A colour: a second colour among her sources feeds the fall each turn (Comb of Light's partner).
  "pearl-shell": { name: "Pearl Shell", rarity: "common", data: fallRule({ k: "twoColours", n: 1 }) },
  // The fall: Gulp's partner (the Pelican Eel, Basket Star).
  jawbone: { name: "Jawbone", rarity: "uncommon", data: fallRule({ k: "gulpMore", n: 1 }) },
  // The owner, 2026-12-21: "split it into two artifacts "All followers gain Gulp 2" and "Gulp triggers on any action, not
  // only attacking (attackers eat first)"". Hollow Stone is the first; this is the second, a gizzard's own stone. A Wait is
  // no action, so a follower that waits gulps nothing.
  "gizzard-stone": { name: "Gizzard Stone", rarity: "uncommon", data: fallRule({ k: "gulpAny" }) },
  // Shoal meets Vent (the Glow and Heat bridge).
  "sea-glass": { name: "Sea Glass", rarity: "uncommon", data: fallRule({ k: "shoalVent", least: 3, n: 1 }) },
  // The fall: what she kills counts toward what she put down (the Vent Keeper's count).
  "crab-claw": { name: "Crab Claw", rarity: "uncommon", data: fallRule({ k: "theirDeadMine" }) },
  // Ink meets Vent: the turn she inks vents, before the hunt can eat.
  cuttlebone: { name: "Cuttlebone", rarity: "uncommon", data: fallRule({ k: "inkedVent", n: 1 }) },
  // The fall: every eater takes more, so every bite grows more.
  "sunken-log": { name: "Sunken Log", rarity: "rare", data: fallRule({ k: "eatMore", n: 1 }) },
  // Vent past the kin: each Vent wounds every kin too.
  pumice: { name: "Pumice", rarity: "rare", data: fallRule({ k: "ventKin", n: 1 }) },
};

/** The slice's keepsakes whole: the pool's twenty-one and the bosses' two. */
export const SLICE_KEEPSAKES: Readonly<Record<string, NamedKeepsake>> = { ...NAMED_KEEPSAKES, ...POOL_KEEPSAKES };
