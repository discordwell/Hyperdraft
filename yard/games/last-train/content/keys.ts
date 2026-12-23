// The ids the pack, the modules, the forks and the tests name each other by: 39 card kinds and the Cinder, 15 fittings
// (13 of them given, fittings.ts), 17 foes and 15 fights over three acts. Each act has a plain fight of each trouble mark
// and its boss, and Acts 1 and 3 a hard fight. The fifteenth, the Slag Run, is opened alone (starts.ts) and never dealt.
//
// Keys keep no word of the title (the story's rule, test/story.test.ts): no key says "train", "last", "out" or "hell".

import type { CardId, CaseId, EnemyId, RelicId } from "../../../packages/core/src/index.ts";
import { cardId, caseId, enemyId, relicId } from "../../../packages/core/src/index.ts";

// ---- cards (section 4) ---------------------------------------------------------------------------------------------

/** The starter (LN77): five of each. */
export const STARTER_KEYS = ["headbutt", "brace"] as const;
/** The owner's eight (LN216, LN217): their Coupled faces are his words. */
export const OWNER_KEYS = ["coal_shovel", "steam_hammer", "salvage_crew", "double_shift", "dead_mans_switch", "runaway_boiler", "dining_car", "coupling_rod"] as const;
/** The three every judge named, mended (section 4). */
export const MENDED_KEYS = ["bellows", "flywheel", "armour_plate"] as const;
/** The cards T4's examples need beside those (section 4's list), and six of draft-2's sample under the four rules. */
export const SAMPLE_KEYS = [
  "rivet_gun", "mail_car", "firebox_blast", "whistle_stop", "cut_loose", "open_her_up", "ash_hopper", "clinkers_rake", "cowcatcher", "semaphore", "ram",
  "hot_box", "stokers_pride", "scalding_jet", "pressure_valve", "spark_shower", "blowdown",
] as const;

/** The nine new cards of `first`, at least one from each of the seven builds: fire, cows, and what hears a card played, a Cinder burned, a hit stopped. */
export const FIRST_KEYS = ["well_done", "trip_hammer", "kitchen_car", "ash_blanket", "cow_tipping", "powder_car", "kerosene", "cowhand", "buckshot"] as const;

export type CardKey = (typeof STARTER_KEYS)[number] | (typeof OWNER_KEYS)[number] | (typeof MENDED_KEYS)[number] | (typeof SAMPLE_KEYS)[number] | (typeof FIRST_KEYS)[number];
export const CARD_KEYS: readonly CardKey[] = [...STARTER_KEYS, ...OWNER_KEYS, ...MENDED_KEYS, ...SAMPLE_KEYS, ...FIRST_KEYS];

/** A card kind's id in the content. */
export const card = (key: CardKey): CardId => cardId(key);

/** The Cinder (3.6): a junk card the ash puts on the draw pile; it cannot be played and can be laid for 1 as a dead car. */
export const CINDER: CardId = cardId("cinder");

/** The starter deck, in order. */
export const STARTER: readonly CardKey[] = ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "brace", "brace", "brace", "brace", "brace"];

// ---- fittings (8.3), the game's relics ------------------------------------------------------------------------------

export const FITTING_KEYS = [
  "brass_bell", "big_stack", "brass_boiler", "pressure_gauge", "headlamp",
  "long_siding", "swing_coupling", "flying_switch",
  "berth_1", "berth_2", "berth_3",
  "bigger_whistle", "spark_arrestor", "asbestos_gloves", "ash_pan",
] as const;
export type FittingKey = (typeof FITTING_KEYS)[number];
export const fitting = (key: FittingKey): RelicId => relicId(key);

/** A Berth's flatcar, by its fitting (8.3; LN284). */
export const BERTHS: Readonly<Partial<Record<FittingKey, number>>> = { berth_1: 1, berth_2: 2, berth_3: 3 };

// ---- foes (3.7, 10) ------------------------------------------------------------------------------------------------

export const FOE_KEYS = [
  // a plain foe of each trouble mark, an act each (Ahead, Alongside, Aboard)
  "yard_bull", "heeler", "rustler",
  "rail_gang", "committee_man", "repo_man",
  // the Slag Run's
  "slag_ladle",
  "tie_burner", "outrider", "coyote",
  // the hard fights of 12.5
  "brand_inspector", "drover",
  // the bosses (LN220) and what they bring
  "hangman", "hook_car", "company_town", "town_model", "devil",
] as const;
export type FoeKey = (typeof FOE_KEYS)[number];
export const foe = (key: FoeKey): EnemyId => enemyId(key);

// ---- fights (12.5), each the story's piece of its name (bible/story.ts) -------------------------------------------

export type FightKey = (typeof FIGHT_KEYS)[number];
export const FIGHT_KEYS = [
  "a1_gate", "a1_heelers", "a1_rustlers", "a1_inspector", "a1_hangman",
  "a2_gang", "a2_committee", "a2_repo", "a2_slag", "a2_town",
  "a3_ties", "a3_outriders", "a3_coyotes", "a3_drovers", "a3_devil",
] as const;
export const fight = (key: FightKey): CaseId => caseId(key);

/** A fight's place: its act, its tier and its trouble mark, and the story's scene it is. `alone`: no chart deals it; it is opened by itself (starts.ts). */
export const FIGHTS: Readonly<Record<FightKey, { readonly act: 1 | 2 | 3; readonly tier: "normal" | "elite" | "boss"; readonly trouble: "ahead" | "alongside" | "aboard"; readonly scene: string; readonly alone?: true }>> = {
  a1_gate: { act: 1, tier: "normal", trouble: "ahead", scene: "a1-gate" },
  a1_heelers: { act: 1, tier: "normal", trouble: "alongside", scene: "a1-first-dogs" },
  a1_rustlers: { act: 1, tier: "normal", trouble: "aboard", scene: "a1-thieves" },
  a1_inspector: { act: 1, tier: "elite", trouble: "aboard", scene: "a1-mark" },
  a1_hangman: { act: 1, tier: "boss", trouble: "alongside", scene: "a1-boss" },
  a2_gang: { act: 2, tier: "normal", trouble: "ahead", scene: "a2-first-gang" },
  a2_committee: { act: 2, tier: "normal", trouble: "alongside", scene: "a2-vote" },
  a2_repo: { act: 2, tier: "normal", trouble: "aboard", scene: "a2-paper" },
  a2_slag: { act: 2, tier: "normal", trouble: "ahead", scene: "a2-slag", alone: true },
  a2_town: { act: 2, tier: "boss", trouble: "alongside", scene: "a2-boss" },
  a3_ties: { act: 3, tier: "normal", trouble: "ahead", scene: "a3-first-ties" },
  a3_outriders: { act: 3, tier: "normal", trouble: "alongside", scene: "a3-first-riders" },
  a3_coyotes: { act: 3, tier: "normal", trouble: "aboard", scene: "a3-pack" },
  a3_drovers: { act: 3, tier: "elite", trouble: "alongside", scene: "a3-smoke" },
  a3_devil: { act: 3, tier: "boss", trouble: "alongside", scene: "a3-boss" },
};

/** The fights a run meets on the chart. */
export const DEALT_FIGHTS: readonly FightKey[] = FIGHT_KEYS.filter((k) => FIGHTS[k].alone !== true);

/** Section 9's example fight: The Rail Gang, 99 health on Regular, against Daisy at 80 with four flatcars and the starter and the owner's three. */
export const EXAMPLE = { fight: "a2_gang" as FightKey, foeHp: 99, hp: 80, flatcars: 4, deck: [...STARTER, "coal_shovel", "steam_hammer", "salvage_crew"] as readonly CardKey[] };
