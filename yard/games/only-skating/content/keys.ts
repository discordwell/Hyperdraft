// The ids the pack, the modules, the forks and the tests name each other by (the T4 architect, round 1, 2026-12-13;
// round 4, 2026-12-20). Cards and parts are section 6.3's of docs/yard/only-skating/mechanic/synthesis.md (round 5);
// foes are round 1's, each keyed by its role, with the gods' daemons, Velvet and the Receiver
// added; fights are the story's page (`bible/story.ts` `page`, its key, party and spot), its three bosses and the Last
// Park. No key carries a word of the title or a cast name (test/story.test.ts). Owned by the T4 architect.

import type { CardId, CaseId, EnemyId, RelicId } from "../../../packages/core/src/index.ts";
import { cardId, caseId, enemyId, relicId } from "../../../packages/core/src/index.ts";
import { page, type PartyId, type SpotShape } from "../bible/story.ts";

// ---- cards (synthesis 6.3: the probe pack's 54 and the four readers it adds) ------------------------------------------

export const CARD_KEYS = [
  // The starter (LN77): plain cards, of no kind, and (LN661) one weak trick of each kind.
  "ollie",
  "brace",
  "boneless",
  "ollie_180",
  "ollie_flip",
  "five_o",
  "nose_grab",
  // Plain cards.
  "scout",
  "bail_out",
  "mixtape",
  // Spin: the Carver's.
  "frontside_180",
  "kick_turn",
  "three_sixty",
  "revert",
  "pivot",
  "body_varial",
  "wind_up",
  "five_forty",
  "inverted_540",
  "carve",
  "fakie_360",
  "nine_hundred",
  // Grind: the Scab's.
  "fifty_fifty",
  "boardslide",
  "nosegrind",
  "rail_ride",
  "smith",
  "feeble",
  "crooked_grind",
  "dig_in",
  "long_rail",
  "darkslide",
  "lockdown",
  "scab_over",
  // Hands: the Catch's. Draft-1's rare was named Dead Hang, the god trick's name now: Handplant, searched by unit pool.
  "tail_grab",
  "melon",
  "stalefish",
  "hang_on",
  "one_foot",
  "nosebone",
  "indy",
  "hold_tight",
  "japan",
  "madonna",
  "late_grab",
  "handplant",
  // Flip: the Kick's.
  "kickflip",
  "heelflip",
  "pop_shove_it",
  "late_flip",
  "varial",
  "pressure_flip",
  "double_flip",
  "showboat",
  "hardflip",
  "casper",
  "laser_flip",
  "triple_flip",
  // The engines (docs/yard/only-skating/engines.md), by kind: spin, grind, hands, flip.
  "windmill",
  "blur",
  "overrotate",
  "big_spin",
  "backspin",
  "red_mist",
  "vertigo",
  "centrifuge",
  "storm_eye",
  "kinetic",
  "handrail",
  "sparks",
  "not_a_scratch",
  "body_armour",
  "slow_grind",
  "dead_weight",
  "wax",
  "wallride",
  "rot",
  "gravel_rash",
  "white_knuckles",
  "take_the_hit",
  "death_grip",
  "long_game",
  "yank",
  "let_go",
  "grudge",
  "crash_test",
  "hangtime",
  "ambidextrous",
  "sticky_feet",
  "switch_up",
  "quick_feet",
  "flip_out",
  "double_take",
  "clean_catch",
  "ghost_ride",
  "kitchen_sink",
  "deja_vu",
  // No kind of their own: they work on the whole bar.
  "everything_at_once",
  "powerslide",
  // The readers 6.3 adds for the gods' road, the long ride and the mix (5.2).
  "owe_it",
  "pay_them_back",
  "long_way_round",
  "lean_on_it",
  // The pool: the ways to win no kind owns.
  "show_off",
  "tough_crowd",
  "come_at_me",
  "hospital_flip",
  "drop_in",
  "slam_section",
  "energy_drink",
  "put_money_on_it",
  "let_it_ride",
  "hung_up",
  "stomp",
  "cannonball",
  "call_it_a_night",
  "blindside",
  "hush_money",
  "barricade",
  "victory_lap",
  "do_a_kickflip",
  "primo",
  "getting_warmer",
  "hair_trigger",
  "noise_complaint",
  "curl_up",
  "loose_board",
  "lunch_money",
  "photo_incentive",
  "crowd_surf",
  "rail_burn",
  "layback",
  "look_no_hands",
  "tre_flip",
  "run_it_back",
  "muscle_memory",
  "hurricane",
  "axle_stall",
  "caveman",
  "timber",
  "everything_is_a_ledge",
  "jersey_barrier",
  "method",
  "break_a_leg",
  "roast_beef",
  "kick_out",
  "chicken",
  "stunt_double",
  "no_comply",
  "bomb_the_hill",
  "push",
  "shrapnel",
  "easy_come",
  "too_easy",
  "pop_out",
  "no_pads",
  "sweep_the_spot",
  "hold_my_drink",
  "full_send",
  "seeing_stars",
  "sleep_when_youre_dead",
  "dominoes",
  "say_yes",
  "disaster",
  "juggling_act",
  "duck",
  "steeze",
  "encore",
  "fingerflip",
  "cover_shot",
  "too_cool",
  "bank_it",
  "where_am_i",
  "on_a_roll",
  "broken_record",
  "ledge_hog",
  "eat_it",
  "gazelle_flip",
  "impossible",
  "did_you_see_that",
  "whiplash_claim",
  "money_talks",
  "salad_grind",
  "bluntslide",
  "nightmare_flip",
  "manual",
  "say_your_prayers",
  "when_in_rome",
  "not_yet",
  "lap_of_honour",
  "back_to_basics",
  "any_second_now",
  "from_the_top",
  "crumple_zone",
  "one_of_these_days",
  "doing_great",
  "on_the_nose",
  "high_five",
] as const;
export type CardKey = (typeof CARD_KEYS)[number];
/** A card whose own picture is not painted yet, and the card whose picture it lies on until it is: the nearest there is. None, now. */
export const LIES_ON: Readonly<Partial<Record<CardKey, CardKey>>> = {};
export const card = (k: CardKey): CardId => cardId(k);

/**
 * The starter (LN77; promise 18): three Ollies, two Braces, a Boneless, and one weak trick of each kind. 2026-12-20,
 * LN661 (LN669): the owner's starter, built as given: two Ollies and two Braces out, an Ollie that spins and an Ollie that
 * flips in for the Ollies, the grind one and the Hands one in for the Braces.
 */
export const STARTER: readonly CardKey[] = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless"];

// ---- board parts (6.3's fourteen, then pool.md's; the run's relics) ---------------------------------------------------------------------

export const PART_KEYS = [
  "bell_metal_bearings",
  "folded_deck",
  "slate_tape",
  "organ_trucks",
  "gods_wheels",
  "cracked_deck",
  "wire_pads",
  "shrine_nose",
  "brass_kicktail",
  "toe_caps",
  "night_wheels",
  "marble_bearings",
  "patchwork_deck",
  "trench_wheels",
  "flat_bar",
  "razor_tail",
  "strongbox",
  "wood_chipper",
  "provosts_whistle",
  "shopping_cart",
  "bail_money",
  "stencil",
  "locals_only",
  "long_ride_home",
  "cargo_shorts",
  "blood_tape",
  "dumpster_key",
  "sponsors_sticker",
  "knee_pads",
  "double_set",
  "bolts",
  "training_wheels",
  "cleaver",
  "grip_tape_halo",
  "thin_soles",
  "bald_grip_tape",
  "best_trick_medal",
  "pit_pass",
  "swellbow",
  "no_skating_sign",
  "velvet_rope",
  "heavy_wheels",
  "kicker",
  "sawdust",
  "loose_trucks",
  "twin_tail",
  "pro_model",
  "crossed_ledger",
  "worn_in_deck",
  "two_tone_deck",
  "notched_deck",
  "hat_on_the_ground",
  "unbending_plate",
  "bolt_cutters",
  "all_nighter",
  "no_brakes",
  "can_of_worms",
  "finders_keepers",
  "stamp_of_approval",
  "jammed_scoreboard",
  "hand_me_downs",
  "tow_rope",
  "magazine_shin_guards",
] as const;
export type PartKey = (typeof PART_KEYS)[number];
const PARTS = new Map<PartKey, RelicId>(PART_KEYS.map((k) => [k, relicId(k)]));
export const part = (k: PartKey): RelicId => PARTS.get(k)!;

// ---- foes (sim7.py `F`; 4.1's parties) -------------------------------------------------------------------------------

/** Each foe: its party (the story's), its act, and what it is: a plain foe, a hard fight's, a boss or one of the gods' daemons. */
export type FoeKind = "plain" | "hard" | "boss" | "daemon" | "park";
/** `looks`: whose pictures he has, by key, where he has none of his own: somebody who fights another way in another run. */
export type FoeSpec = { readonly party: PartyId; readonly act: 1 | 2 | 3 | 4; readonly kind: FoeKind; readonly sim: string; readonly looks?: string };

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
  unpaid: { party: "conscripts", act: 1, kind: "plain", sim: "none" },
  town_clock: { party: "knights", act: 1, kind: "boss", sim: "none" },
  giant: { party: "knights", act: 1, kind: "boss", sim: "none" },
  // The undercity, Act 1's side road. The simulation knew none of them.
  many: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  handful: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  bedtime: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  quiet: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  inspector: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  lost: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  old_no: { party: "undercity", act: 1, kind: "hard", sim: "none" },
  // The Great No's signs, one against each kind of trick: he plants them (mechanics/line/spots-hard.ts).
  no_spin: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  no_grind: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  no_hands: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  no_flip: { party: "undercity", act: 1, kind: "plain", sim: "none" },
  // Act 2, No Man's Land
  brute: { party: "brutes", act: 2, kind: "plain", sim: "greedygut" },
  crawler: { party: "swarm", act: 2, kind: "plain", sim: "teeming" },
  // LN550: the Bought, once keyed `owing`.
  bought: { party: "debtors", act: 2, kind: "plain", sim: "owing" },
  privateer: { party: "privateers", act: 2, kind: "plain", sim: "licensed" },
  front_trooper: { party: "conscripts", act: 2, kind: "plain", sim: "trooper2" },
  crater_attendant: { party: "keepers", act: 2, kind: "plain", sim: "attendant2" },
  huntsman: { party: "hunter", act: 2, kind: "hard", sim: "huntsman" },
  swarm_mother: { party: "swarm", act: 2, kind: "hard", sim: "teeming_big" },
  cook: { party: "brutes", act: 2, kind: "boss", sim: "cook" },
  prizefighter: { party: "conscripts", act: 2, kind: "boss", sim: "none" },
  // Two of him stand there, each by a name of his own (act2.ts `NAMES2`).
  brother: { party: "brutes", act: 2, kind: "boss", sim: "none" },
  // Act 3, The Deep End
  deep_attendant: { party: "keepers", act: 3, kind: "plain", sim: "attendant3" },
  mummer: { party: "troupe", act: 3, kind: "plain", sim: "mummer" },
  seer: { party: "seers", act: 3, kind: "plain", sim: "forewarned" },
  // The two who get out of the Collector's glass cases. The trooper is of no army she has met; the Greedygut has an axe, and moves of his own.
  deep_trooper: { party: "preserved", act: 3, kind: "plain", sim: "trooper3" },
  deep_brute: { party: "preserved", act: 3, kind: "plain", sim: "none" },
  critic: { party: "troupe", act: 3, kind: "plain", sim: "mummer" },
  framer: { party: "keepers", act: 3, kind: "plain", sim: "attendant3" },
  oathless: { party: "turncoats", act: 3, kind: "hard", sim: "oathless" },
  lord: { party: "keepers", act: 3, kind: "boss", sim: "lord" },
  // The same man, fighting another way (`BOSSES`).
  lord_collection: { party: "keepers", act: 3, kind: "boss", sim: "none", looks: "lord" },
  // The same man in his other way to fight (`BOSSES` "a3-deep"): his own health and moves.
  lord_deep: { party: "keepers", act: 3, kind: "boss", sim: "lord", looks: "lord" },
  // Every act: the gods' daemons, three ranks for each god, and what climbs out of a Two-for-One (docs/yard/only-skating/daemons.md).
  // Their health and blows are the debt's by act (`DebtTuning.daemons`). `looks`: until one is painted he has the pictures of who collected for his god before.
  skinner: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_spin" },
  hill_bomb: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_spin" },
  butchers_bill: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_spin" },
  weeper: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_grind" },
  good_boy: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_grind" },
  old_bellyful: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_grind" },
  heel: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_flip" },
  seen_it: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_flip" },
  too_much: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_flip" },
  two_for_one: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_hands" },
  two_for_one_half: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_hands" },
  fine_print: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_hands" },
  told_you_so: { party: "collectors", act: 1, kind: "daemon", sim: "none", looks: "bailiff_hands" },
  // Act 4, the Last Park (2.10; LN613, LN614, LN620 to LN622, LN633).
  velvet: { party: "collectors", act: 4, kind: "park", sim: "velvet" },
  receiver: { party: "collectors", act: 4, kind: "park", sim: "receiver" },
} as const satisfies Readonly<Record<string, FoeSpec>>;
export type FoeKey = keyof typeof FOES;
export const FOE_KEYS = Object.keys(FOES) as FoeKey[];
export const foe = (k: FoeKey): EnemyId => enemyId(k);
/** Whose pictures a foe has, by key: his own, or whose he `looks` like. */
export const looksLike = (k: string): string => (FOES as Readonly<Record<string, FoeSpec>>)[k]?.looks ?? k;

// ---- fights (the story's page and the bosses) -----------------------------------------------------------------------------

/**
 * A fight: its act, its tier, its party and spot (the case's `marks` and `mech.line.spot`, LN361), whether it is an act's
 * first fight, and whether it is the one a new player's very first run opens on (core `ActDef.firstRun`), which no map
 * deals to anyone else.
 */
export type FightSpec = {
  readonly act: 1 | 2 | 3 | 4;
  readonly tier: "normal" | "elite" | "boss";
  readonly party: PartyId;
  readonly spot: SpotShape;
  readonly first: boolean;
  readonly newcomer?: true;
  /** It stands on the undercity's side road alone (content/map.ts `UNDER`), and pays double (act1.ts `UNDER_PAYS`). */
  readonly under?: true;
  /** A boss's other way to fight: the fight whose scene, name, spot and place on the page it has. Its rule, its room and its moves are its own. */
  readonly like?: string;
  /** One of the ways he fights: its name, small under his in the largest letters and on the map, and what he says as it opens, where that isn't the scene's own line. */
  readonly way?: { readonly name: string; readonly opens?: string };
};

/** The fight at the undercity's way in. */
export const UNDER_DOOR = "a1-under-robe";

/** The fight a new player's very first run opens on. */
export const NEWCOMER = "a1-new-boots";

const actOf = (key: string): 1 | 2 | 3 => (key.startsWith("a1-") ? 1 : key.startsWith("a2-") ? 2 : 3);

/**
 * The bosses' fights, by the story's scene keys: each one's party and spot. Every boss of an act is in its draw, one a run
 * (core run/deal.ts), and the map says which from the first step. The first of an act is the one a run saved before there
 * were two meets, so a new one goes below it (docs/yard/only-skating/bosses.md, "To add one").
 */
export const BOSSES: Readonly<Record<string, FightSpec>> = {
  "a1-boss": { act: 1, tier: "boss", party: "conscripts", spot: "gap", first: false },
  "a1-clock": { act: 1, tier: "boss", party: "knights", spot: "floor", first: false },
  "a1-giant": { act: 1, tier: "boss", party: "knights", spot: "rail", first: false },
  "a2-boss": { act: 2, tier: "boss", party: "brutes", spot: "bowl", first: false },
  "a2-ring": { act: 2, tier: "boss", party: "conscripts", spot: "bowl", first: false },
  "a2-plank": { act: 2, tier: "boss", party: "brutes", spot: "ramp", first: false },
  "a3-boss": { act: 3, tier: "boss", party: "keepers", spot: "bowl", first: false, way: { name: "The Clean Floor" } },
  "a3-collection": { act: 3, tier: "boss", party: "keepers", spot: "bowl", first: false, like: "a3-boss", way: { name: "The Collection", opens: "Now you're standing under it." } },
  // Called by the pool's own name, the one the opening gives it and the act bears (2026-12-24).
  "a3-deep": { act: 3, tier: "boss", party: "keepers", spot: "bowl", first: false, like: "a3-boss", way: { name: "The Deep End", opens: "It's deeper than it looks." } },
  // The Last Park (2.10): every spot's bonus and the Ultimate bonus; Velvet, then the Receiver.
  "a4-park": { act: 4, tier: "boss", party: "collectors", spot: "bowl", first: false },
};

/** Every fight of the probe, by its key: the story's page, then the bosses. */
export const FIGHTS: Readonly<Record<string, FightSpec>> = {
  ...Object.fromEntries(
    Object.entries(page).map(([key, p]) => [key, { act: actOf(key), tier: p.stop === "hard-fight" ? "elite" : "normal", party: p.party, spot: p.spot, first: key.includes("-first-"), ...(key === NEWCOMER ? { newcomer: true as const } : {}), ...(p.under === true ? { under: true as const } : {}) } satisfies FightSpec]),
  ),
  ...BOSSES,
};
export const FIGHT_KEYS = Object.keys(FIGHTS);
/** The fight whose scene, spot and place on the page one has: its own, or the boss's it is another way of. */
export const likeOf = (key: string): string => FIGHTS[key]?.like ?? key;
/** The name of the way a boss fights in this fight, by its key or its case's id, or null for one who has only the one. */
export const wayOf = (k: string): string | null => FIGHTS[k.replace(/_/g, "-")]?.way?.name ?? null;
/** A fight's case id: its page key with each hyphen an underscore, since a content id holds none (core `isContentId`). */
export const fight = (k: string): CaseId => {
  if (FIGHTS[k] === undefined) throw new Error(`content/keys.ts: no fight ${k}`);
  return caseId(k.replace(/-/g, "_"));
};

// ---- the map's stops (story 6.2; 10) ---------------------------------------------------------------------------------------

/** The page's kinds of stop (core `MapRules.kinds`; the boss is core's `last`). `first`: an act's first fight, one of two or three; `door`, `under` and `under_hard`: the undercity's first fight, its fights and its hard fight, on its side road alone. */
export const STOP_KINDS = ["first", "fight", "hard", "stash", "rest", "shop", "door", "under", "under_hard"] as const;
export type StopKey = (typeof STOP_KINDS)[number];

// ---- an act of the pack (content/act1.ts to act3.ts) -------------------------------------------------------------------------

/** What each act's file gives the pack: its foes, its fights, its leads (a map run still names them, core `ActDef`) and the act. */
export type ActPack = {
  readonly foes: readonly import("../../../packages/core/src/index.ts").EnemyDef[];
  readonly fights: readonly import("../../../packages/core/src/index.ts").CaseDef[];
  readonly leads: readonly import("../../../packages/core/src/index.ts").LeadDef[];
  readonly act: import("../../../packages/core/src/index.ts").ActDef;
};

/** The scene that says who sells for the gods and that they collect: it plays over their first offer of a run, before anything of theirs is taken. */
export const FIRST_OFFER_SCENE = "a1-home";
