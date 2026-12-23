// Hasp. Four hundred rented rooms, and what has moved into them: in the wood the beasts came at her, here they mostly
// wait. The design and what is true of each animal are in the notes. Numbers are Hard's.

import type { CardDef, CaseDef, EnemyDef } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import { GRUB, GRUB_BITES, PAST } from "../../mechanics/beasts.ts";
import { aside, bang, beast, does, fight, move, over, past, strikes, winds } from "./kit.ts";

const acts = [2] as const;
/** The suits of the Queue from the front: what each holds, and hits for. */
// Each hits with what its painting holds.
const SUITS = [
  ["queue_1", "First in the Queue", 64, 15, "Mace", "club"], ["queue_2", "Second in the Queue", 44, 8, "Short sword", "knife"],
  ["queue_3", "Third in the Queue", 30, 5, "Stick", "club"], ["queue_4", "Last in the Queue", 16, 3, "Fists", "fist"],
] as const;
const suits = SUITS.map(([id]) => id);

export const beasts2: EnemyDef[] = [
  // ---- ordinary ----
  beast("victuallers_man", "Victualler's Man", {
    acts, hp: 48,
    moves: [move("sharpens", "Sharpens", null, does("sharpens", 3))],
    put: [move("opens", "Wedge and mallet", "hatchet", strikes(13))],
    lunge: move("lunge", "Cuts", "knife", strikes(8)),
    rules: [{ is: "waits", n: 3, until: 5 }],
  }),
  beast("sabre_wasp", "Sabre Wasp", {
    acts, hp: 82,
    moves: [move("feels", "Feels you over", null, winds()), move("drill", "Drill", "knife", strikes(15), does("lays", 12)), move("buffets", "Buffets", "club", strikes(11))],
    lunge: move("lunge", "Stabs", "knife", strikes(14)),
    rules: [{ is: "lays", shell: 12 }], grows: { drill: 3 },
  }),
  beast("chinch", "Chinch", {
    acts, hp: 92,
    moves: [move("bite", "Bite", "bite", strikes(9))],
    put: [move("full", "Lies up", null, does("lies_up", 0))],
    rules: [{ is: "gorges", most: 4, turns: 2 }], grows: { bite: 4 },
  }),
  beast("dubber", "Dubber", {
    acts, hp: 75,
    moves: [move("undoes", "Undoes a strap", null, does("undoes", 8)), move("bodkin", "Bodkin", "knife", strikes(13)), move("picks", "Bodkin, and a strap", "knife", strikes(13), does("undoes", 8))],
    lunge: move("lunge", "Bodkin", "knife", strikes(15)),
    rules: [{ is: "undoes", n: 8 }],
  }),
  beast("spitter", "Spitter", {
    acts, hp: 66,
    moves: [move("spit", "Spit", "water", strikes(8), does("glues", 0)), move("walks_up", "Walks up slowly", null, winds()), move("bite", "Bite", "bite", strikes(16))],
    lunge: move("lunge", "Snaps", "bite", strikes(14)),
    rules: [{ is: "glues", on: "spit" }],
  }),
  beast("long_legs", "Long-legs", {
    acts, hp: 52,
    moves: [move("reaches", "Reaches down", "reach", strikes(6, 2)), move("line", "Throws a line over you", null, does("trips", 1)), move("hook", "Hook", "hook", strikes(17))],
    lunge: move("lunge", "Drops on you", "reach", strikes(13)),
    rules: [{ is: "dodges" }],
  }),
  beast("blackbeetle", "Blackbeetle", {
    acts, hp: 64,
    moves: [move("bite", "Bite", "bite", strikes(11)), move("bites", "Bite", "bite", strikes(11)), move("feelers", "Cleans its feelers", null, does("feelers"))],
    put: [move("kicks", "Kicks", "club", strikes(14)), move("blunders", "Walks into another", null, does("blunders", 14))],
    lunge: move("lunge", "Rushes", "bite", strikes(15)),
    rules: [{ is: "walks", turns: 2 }], blind: ["blunders", "kicks"],
  }),
  beast("chucker_out", "Chucker-out", {
    acts, hp: 76,
    moves: [move("waves", "Waves it", null, winds()), move("claw", "The Claw", "club", strikes(29)), move("boots", "Boots", "club", strikes(13))],
    lunge: move("lunge", "The small claw", "hook", strikes(11)),
    rules: [{ is: "sham", on: "claw", kicks: "boots", n: 3, tells: 15 }],
  }),
  beast("earwig", "Earwig", {
    acts, hp: 100,
    moves: [move("cleans", "Cleans the eggs", null, does("cleans"))],
    put: [move("pincers", "Pincers", "hook", strikes(19)), move("nips", "Pincers", "hook", strikes(10, 2))],
    lunge: move("lunge", "Turns on you", "hook", strikes(20)),
    rules: [{ is: "broods", turns: 3, into: "earwig_young", count: 4 }], grows: { pincers: 3, nips: 3 },
  }),
  beast("earwig_young", "Young Earwig", { acts, hp: 10, moves: [move("bite", "Bite", "bite", strikes(3))], rules: [{ is: "young" }] }),

  // ---- hard ----
  beast("thumb_splitter", "Thumb-splitter", {
    acts, hp: 195, role: "elite",
    moves: [move("jab", "Fist, bang", "fist", strikes(9), bang(9)), move("folds", "Folds the arm back", null, winds()), move("blow", "Fist, bang", "fist", strikes(18), bang(18))],
    lunge: move("lunge", "The other fist", "fist", strikes(16)),
    rules: [{ is: "bangs", cracks: 3 }], grows: { jab: 3, blow: 3 },
  }),
  ...SUITS.map(([id, name, hp, hit, holds, how], at) => beast(id, name, {
    acts, hp, role: "elite" as const,
    moves: [move("hits", holds, how, strikes(hit)), move("steps", "Steps up", null, does("steps"))],
    order: { opener: at === 0 ? [] : ["steps"], cycle: ["hits"] },
    lunge: move("lunge", "Goes for you", how, strikes(hit)),
    rules: [{ is: "queues" as const, suits, at }],
  })),
  beast("death_watch", "Death-watch", {
    acts, hp: 205, role: "elite",
    moves: [move("butts", "Butts", "club", strikes(15)), move("plaster", "Drops plaster", "earth", strikes(9, 2)), move("listens", "Listens", null, does("listens"))],
    lunge: move("lunge", "Falls on you", "club", strikes(17)),
    rules: [{ is: "knocks", at: 8, falls: 20, more: 5 }],
  }),

  // ---- bosses ----
  beast("number_nine", "Number Nine", {
    acts, hp: 340, role: "boss",
    moves: [move("drags", "Drags you in", "hook", strikes(18)), move("shut", "Shuts the door", "bite", winds(), aside(6)), move("comes", "Comes out", "bite", strikes(10)), move("fangs", "Fangs", "bite", strikes(31))],
    lunge: move("lunge", "Out at you", "bite", strikes(25)),
    rules: [{ is: "door", on: "shut", each: 5, gap: 2 }], grows: { drags: 4, comes: 4, fangs: 4, lunge: 3 },
  }),
  beast("robber", "The Robber", {
    acts, hp: 335, role: "boss",
    moves: [move("pinch", "Pinch", "hook", strikes(17)), move("climbs", "Climbs", null, winds(), does("snatches")), move("drops", "Drops on you", "club", over(31)), move("pinches", "Pinch", "hook", strikes(12, 2))],
    lunge: move("lunge", "Reaches down", "hook", strikes(21)),
    rules: [{ is: "robs", each: 2, drops: 40 }], grows: { pinch: 3, drops: 3, pinches: 3, lunge: 3 },
  }),
  beast("victualler", "The Victualler", {
    acts, hp: 325, role: "boss",
    moves: [move("ladle", "Ladle", "club", strikes(18)), move("rakes", "Rakes the fire", "bite", aside(4, PAST), does("rakes", 2)), move("cleaver", "Cleaver", "hatchet", strikes(33)), move("skewers", "Skewers", "knife", strikes(7, 3))],
    put: [move("eats", "Sits down to eat", "hook", past(45))],
    lunge: move("lunge", "Prods you", "hook", strikes(22)),
    rules: [{ is: "cooks", at: 10, per: 10, eats: 45 }], grows: { ladle: 4, cleaver: 4, skewers: 1, lunge: 2 },
  }),
];

/** What the beasts put in her deck. */
export const left2: CardDef[] = [
  { type: "junk", id: cardId(GRUB), name: "Grub", rarity: "special", leaves: "encounter", says: `When you draw it, it bites for ${GRUB_BITES}, past Shell. Moult with it in your hand and it goes out with the old shell.` },
];

export const fights2: CaseDef[] = [
  fight(2, "a2_men", "The Victualler's Men", "normal", "victuallers_man", "victuallers_man", "victuallers_man"),
  fight(2, "a2_beetles", "Two Blackbeetles", "normal", "blackbeetle", "blackbeetle@feelers"),
  fight(2, "a2_cellar", "Spitter and Long-legs", "normal", "spitter", "long_legs@line"),
  fight(2, "a2_tank", "Spitter and the Men", "normal", "spitter", "victuallers_man", "victuallers_man"),
  fight(2, "a2_drill", "Sabre Wasp and Dubber", "normal", "sabre_wasp", "dubber@picks"),
  fight(2, "a2_chinches", "Two Chinches", "normal", "chinch", "chinch"),
  fight(2, "a2_panels", "Chinch and Sabre Wasp", "normal", "chinch", "sabre_wasp"),
  fight(2, "a2_corners", "Long-legs and Blackbeetle", "normal", "long_legs", "blackbeetle@feelers"),
  fight(2, "a2_door", "Two Chuckers-out", "normal", "chucker_out", "chucker_out@boots"),
  fight(2, "a2_clutch", "Earwig and Chinch", "normal", "earwig", "chinch"),
  fight(2, "a2_locks", "Dubber and Chucker-out", "normal", "dubber", "chucker_out"),
  fight(2, "a2_cavity", "Earwig and Blackbeetle", "normal", "earwig", "blackbeetle"),
  fight(2, "a2_thumb", "Thumb-splitter", "elite", "thumb_splitter"),
  fight(2, "a2_queue", "The Queue", "elite", ...suits),
  fight(2, "a2_deathwatch", "Death-watch", "elite", "death_watch"),
  fight(2, "a2_nine", "Number Nine", "boss", "number_nine"),
  fight(2, "a2_robber", "The Robber", "boss", "robber"),
  fight(2, "a2_victualler", "The Victualler", "boss", "victualler"),
];
