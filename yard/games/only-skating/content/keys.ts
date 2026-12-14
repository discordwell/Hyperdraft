// The ids the pack, the modules, the forks and the tests name each other by (the T4 architect, round 1, 2026-12-13).
// Cards and parts are section 8's of docs/yard/only-skating/mechanic/synthesis.md; foes are the T3 simulation's
// (`sim7.py` `F`, in the T3 r2 revise seat's scratch), each keyed by its role; fights are the story's page
// (`bible/story.ts` `page`, its key, party and spot) and its three bosses. No key carries a word of the title or a cast
// name (test/story.test.ts). Owned by the T4 architect.

import type { CardId, CaseId, EnemyId, RelicId } from "../../../packages/core/src/index.ts";
import { cardId, caseId, enemyId, relicId } from "../../../packages/core/src/index.ts";
import { page, type PartyId, type SpotShape } from "../bible/story.ts";

// ---- cards (section 8: the starter's 3 and 28 found) -----------------------------------------------------------------

export const CARD_KEYS = [
  "ollie",
  "brace",
  "boneless",
  "kickflip",
  "heelflip",
  "pressure_flip",
  "late_flip",
  "roll_away",
  "fifty_fifty",
  "boardslide",
  "nosegrind",
  "crooked_grind",
  "pop_out",
  "lockdown",
  "tail_grab",
  "melon",
  "stalefish",
  "hang_on",
  "frontside_180",
  "kick_turn",
  "three_sixty",
  "five_forty",
  "wind_up",
  "owe_it",
  "ask_them",
  "borrowed_air",
  "everybody_falls",
  "scout_the_spot",
  "mixtape",
  "bail_out",
  "carve",
] as const;
export type CardKey = (typeof CARD_KEYS)[number];
export const card = (k: CardKey): CardId => cardId(k);

/** The starter (LN77; promise 19): five Ollies, four Braces and a Boneless. */
export const STARTER: readonly CardKey[] = ["ollie", "ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "brace", "boneless"];

// ---- board parts (section 8's twelve; the run's relics) ------------------------------------------------------------------

export const PART_KEYS = [
  "bell_metal_bearings",
  "slate_grip_tape",
  "organ_pipe_trucks",
  "shrine_nose",
  "trench_wheels",
  "brass_kicktail",
  "patchwork_deck",
  "wire_pads",
  "marble_bearings",
  "cracked_deck",
  "bailiffs_receipt",
  "hook_bearings",
] as const;
export type PartKey = (typeof PART_KEYS)[number];
export const part = (k: PartKey): RelicId => relicId(k);

// ---- foes (sim7.py `F`; 4.1's parties) -------------------------------------------------------------------------------

/** Each foe: its party (the story's), its act, and what it is: a plain foe, a hard fight's, a boss or a Bailiff. */
export type FoeKind = "plain" | "hard" | "boss" | "bailiff";
export type FoeSpec = { readonly party: PartyId; readonly act: 1 | 2 | 3; readonly kind: FoeKind; readonly sim: string };

export const FOES = {
  // Act 1, Holy Ground
  trooper: { party: "conscripts", act: 1, kind: "plain", sim: "trooper" },
  sergeant: { party: "conscripts", act: 1, kind: "plain", sim: "sergeant" },
  provost: { party: "officers", act: 1, kind: "plain", sim: "provost" },
  sister: { party: "nuns", act: 1, kind: "plain", sim: "sister" },
  wright: { party: "priests", act: 1, kind: "plain", sim: "wright" },
  attendant: { party: "keepers", act: 1, kind: "plain", sim: "attendant" },
  knight: { party: "knights", act: 1, kind: "plain", sim: "unbending_lite" },
  marshal: { party: "officers", act: 1, kind: "hard", sim: "the_provost" },
  shrine_walker: { party: "priests", act: 1, kind: "hard", sim: "cathedral" },
  knight_captain: { party: "knights", act: 1, kind: "hard", sim: "unbending" },
  pay_wagon: { party: "conscripts", act: 1, kind: "boss", sim: "pay_wagon" },
  // Act 2, No Man's Land
  brute: { party: "brutes", act: 2, kind: "plain", sim: "greedygut" },
  crawler: { party: "swarm", act: 2, kind: "plain", sim: "teeming" },
  owing: { party: "debtors", act: 2, kind: "plain", sim: "owing" },
  privateer: { party: "privateers", act: 2, kind: "plain", sim: "licensed" },
  front_trooper: { party: "conscripts", act: 2, kind: "plain", sim: "trooper2" },
  crater_attendant: { party: "keepers", act: 2, kind: "plain", sim: "attendant2" },
  huntsman: { party: "hunter", act: 2, kind: "hard", sim: "huntsman" },
  swarm_mother: { party: "swarm", act: 2, kind: "hard", sim: "teeming_big" },
  cook: { party: "brutes", act: 2, kind: "boss", sim: "cook" },
  // Act 3, The Deep End
  deep_attendant: { party: "keepers", act: 3, kind: "plain", sim: "attendant3" },
  mummer: { party: "troupe", act: 3, kind: "plain", sim: "mummer" },
  seer: { party: "seers", act: 3, kind: "plain", sim: "forewarned" },
  deep_trooper: { party: "conscripts", act: 3, kind: "plain", sim: "trooper3" },
  oathless: { party: "turncoats", act: 3, kind: "hard", sim: "oathless" },
  lord: { party: "keepers", act: 3, kind: "boss", sim: "lord" },
  // Every act: the dark gods' collector (2.5). His health and hit are the debt's by act (`DebtTuning.bailiff`).
  bailiff: { party: "collectors", act: 1, kind: "bailiff", sim: "bailiff" },
} as const satisfies Readonly<Record<string, FoeSpec>>;
export type FoeKey = keyof typeof FOES;
export const FOE_KEYS = Object.keys(FOES) as FoeKey[];
export const foe = (k: FoeKey): EnemyId => enemyId(k);

// ---- fights (the story's page and its three bosses) ----------------------------------------------------------------------

/** A fight: its act, its tier, its party and spot (the case's `marks` and `mech.line.spot`, LN361), and whether it is an act's first fight. */
export type FightSpec = {
  readonly act: 1 | 2 | 3;
  readonly tier: "normal" | "elite" | "boss";
  readonly party: PartyId;
  readonly spot: SpotShape;
  readonly first: boolean;
};

const actOf = (key: string): 1 | 2 | 3 => (key.startsWith("a1-") ? 1 : key.startsWith("a2-") ? 2 : 3);

/** The bosses' fights: the story's scene keys, and the boss's party and spot (4.1; sim7.py `CASES`). */
const BOSSES: Readonly<Record<string, FightSpec>> = {
  "a1-boss": { act: 1, tier: "boss", party: "conscripts", spot: "gap", first: false },
  "a2-boss": { act: 2, tier: "boss", party: "brutes", spot: "bowl", first: false },
  "a3-boss": { act: 3, tier: "boss", party: "keepers", spot: "bowl", first: false },
};

/** Every fight of the probe, by its key: the story's page, then the bosses. */
export const FIGHTS: Readonly<Record<string, FightSpec>> = {
  ...Object.fromEntries(
    Object.entries(page).map(([key, p]) => [key, { act: actOf(key), tier: p.stop === "hard-fight" ? "elite" : "normal", party: p.party, spot: p.spot, first: key.includes("-first-") } satisfies FightSpec]),
  ),
  ...BOSSES,
};
export const FIGHT_KEYS = Object.keys(FIGHTS);
/** A fight's case id: its page key with each hyphen an underscore, since a content id holds none (core `isContentId`). */
export const fight = (k: string): CaseId => {
  if (FIGHTS[k] === undefined) throw new Error(`content/keys.ts: no fight ${k}`);
  return caseId(k.replace(/-/g, "_"));
};

// ---- the map's stops (story 6.2; 10) ---------------------------------------------------------------------------------------

/** The page's kinds of stop (core `MapRules.kinds`; the boss is core's `last`). `first`: an act's first fight, one of two or three. */
export const STOP_KINDS = ["first", "fight", "hard", "stash", "rest", "shop"] as const;
export type StopKey = (typeof STOP_KINDS)[number];

// ---- statuses (13.4) -----------------------------------------------------------------------------------------------------------

/** The game's statuses on foes, by id: Rattled, Slowed and closing in (drawn as Ridden). Her marks are the modules' state. */
export const STATUS = { rattled: "rattled", slowed: "slowed", closing: "closing" } as const;

// ---- an act of the pack (content/act1.ts to act3.ts) -------------------------------------------------------------------------

/** What each act's file gives the pack: its foes, its fights, its leads (a map run still names them, core `ActDef`) and the act. */
export type ActPack = {
  readonly foes: readonly import("../../../packages/core/src/index.ts").EnemyDef[];
  readonly fights: readonly import("../../../packages/core/src/index.ts").CaseDef[];
  readonly leads: readonly import("../../../packages/core/src/index.ts").LeadDef[];
  readonly act: import("../../../packages/core/src/index.ts").ActDef;
};
