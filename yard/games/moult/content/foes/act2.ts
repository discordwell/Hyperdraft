// Hasp. Four hundred rented rooms, and what has moved into them: in the wood the beasts came at her, here they mostly
// wait. The design and what is true of each animal are in the notes. Numbers are Hard's.

import type { CardDef, CaseDef, EnemyDef } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import { GRUB, GRUB_BITES, PAST } from "../../mechanics/beasts.ts";
import { DEEP, TURN, aside, bang, beast, does, fight, late, move, or, over, past, strikes, winds } from "./kit.ts";

const acts = [2] as const;
/** The suits of the Queue from the front: what each holds, and hits for. */
// Each hits with what its painting holds.
const SUITS = [
  ["queue_1", "First in the Queue", 74, 7, "Mace", "club"], ["queue_2", "Second in the Queue", 51, 4, "Short sword", "knife"],
  ["queue_3", "Third in the Queue", 35, 3, "Stick", "club"], ["queue_4", "Last in the Queue", 18, 2, "Fists", "fist"],
] as const;
const suits = SUITS.map(([id]) => id);
/** What a Blackbeetle kicks her for once it has no head. */
const KICK = 13;

/**
 * 2026-12-25: an ordinary one here had about a quarter more health and hit a fifth harder, twice what the wood has of either. Of 98 first runs on Hard by
 * somebody who knows such games none was won and 61 ended in this act, 44 of them in its ordinary rooms, which took 17 health each (the wood's took 5).
 * As it is now they take 13 and end 17. The hard ones and the bosses hit a sixth harder, and their company came as turn 1 ended.
 */
export const beasts2: EnemyDef[] = [
  // ---- ordinary ----
  beast("victuallers_man", "Victualler's Man", {
    acts, hp: 42,
    moves: [move("sharpens", "Sharpens", "knife", aside(3), does("sharpens", 3))],
    put: [move("opens", "Wedge and mallet", "hatchet", strikes(13))],
    lunge: move("lunge", "Cuts", "knife", strikes(7)),
    rules: [{ is: "waits", n: 4, until: 4 }],
  }),
  beast("sabre_wasp", "Sabre Wasp", {
    acts, hp: 86,
    moves: [move("feels", "Feels you over", "knife", winds(), aside(6)), move("drill", "Drill", "knife", strikes(15), does("lays", 12)), move("buffets", "Buffets", "club", strikes(11))],
    lunge: move("lunge", "Stabs", "knife", strikes(14)),
    rules: [{ is: "lays", shell: 12 }], grows: { drill: 3 },
  }),
  beast("chinch", "Chinch", {
    acts, hp: 94,
    moves: [move("bite", "Bite", "bite", strikes(9))],
    put: [move("full", "Lies up", null, does("lies_up", 0))],
    rules: [{ is: "gorges", most: 4, turns: 2 }], grows: { bite: 3 },
  }),
  beast("dubber", "Dubber", {
    acts, hp: 80,
    moves: [move("undoes", "Undoes a strap", "knife", aside(6), does("undoes", 8)), move("bodkin", "Bodkin", "knife", strikes(13)), move("picks", "Bodkin, and a strap", "knife", strikes(13), does("undoes", 8))],
    lunge: move("lunge", "Bodkin", "knife", strikes(15)),
    rules: [{ is: "undoes", n: 8 }],
  }),
  beast("spitter", "Spitter", {
    acts, hp: 70,
    moves: [move("spit", "Spit", "water", strikes(8), does("glues", 0)), move("walks_up", "Walks up slowly", "bite", winds(), aside(6)), move("bite", "Bite", "bite", strikes(15))],
    lunge: move("lunge", "Snaps", "bite", strikes(14)),
    rules: [{ is: "glues", on: "spit" }],
  }),
  beast("long_legs", "Long-legs", {
    acts, hp: 56,
    moves: [move("reaches", "Reaches down", "reach", strikes(6, 2)), move("line", "Throws a line over you", "reach", aside(6), does("trips", 1)), move("hook", "Hook", "hook", strikes(16))],
    lunge: move("lunge", "Drops on you", "reach", strikes(13)),
    rules: [{ is: "dodges" }],
  }),
  beast("blackbeetle", "Blackbeetle", {
    acts, hp: 54,
    moves: [move("bite", "Bite", "bite", strikes(10)), move("bites", "Bite", "bite", strikes(10)), move("feelers", "Cleans its feelers", "bite", does("feelers"), aside(5))],
    put: [move("kicks", "Kicks", "club", strikes(KICK)), move("blunders", "Walks into another", null, does("blunders", 14))],
    lunge: move("lunge", "Rushes", "bite", strikes(14)),
    rules: [{ is: "walks", turns: 2, kick: KICK }], blind: ["blunders", "kicks"],
  }),
  beast("chucker_out", "Chucker-out", {
    acts, hp: 70,
    moves: [move("waves", "Waves it", "club", winds(), aside(6)), move("claw", "The Claw", "club", strikes(23)), move("boots", "Boots", "club", strikes(10))],
    lunge: move("lunge", "The small claw", "hook", strikes(10)),
    rules: [{ is: "sham", on: "claw", kicks: "boots", n: 3, tells: 15 }],
  }),
  beast("earwig", "Earwig", {
    acts, hp: 105,
    moves: [move("cleans", "Cleans the eggs", null, does("cleans"))],
    put: [move("pincers", "Pincers", "hook", strikes(18)), move("nips", "Pincers", "hook", strikes(10, 2))],
    lunge: move("lunge", "Turns on you", "hook", strikes(18)),
    rules: [{ is: "broods", turns: 3, into: "earwig_young", count: 4 }], grows: { pincers: 3, nips: 3 },
  }),
  beast("earwig_young", "Young Earwig", { acts, hp: 11, moves: [move("bite", "Bite", "bite", strikes(3))], rules: [{ is: "young" }] }),

  // ---- hard ----
  beast("thumb_splitter", "Thumb-splitter", {
    acts, hp: 270, role: "elite",
    moves: [move("jab", "Fist, bang", "fist", strikes(11), bang(11)), move("folds", "Folds the arm back", null, winds()), move("blow", "Fist, bang", "fist", strikes(22), bang(22))],
    lunge: move("lunge", "The other fist", "fist", strikes(19)),
    rules: [{ is: "bangs", cracks: 3 }, { is: "hair", on: "blow" }], grows: { jab: 3, blow: 3 },
  }),
  ...SUITS.map(([id, name, hp, hit, holds, how], at) => beast(id, name, {
    acts, hp, role: "elite" as const,
    moves: [move("hits", holds, how, strikes(hit, 2)), move("steps", "Steps up", null, does("steps"))],
    // On turn 1 three of them only stepped up, and that turn asked nothing: five met them and none lost any health (players, 2026-12-24).
    order: { opener: at < 2 ? [] : ["steps"], cycle: ["hits"] },
    lunge: move("lunge", "Goes for you", how, strikes(hit, 2)),
    rules: [{ is: "queues" as const, suits, at }],
  })),
  beast("death_watch", "Death-watch", {
    acts, hp: 260, role: "elite",
    moves: [move("butts", "Butts", "club", strikes(18)), move("plaster", "Drops plaster", "earth", strikes(11, 2)), move("listens", "Listens", null, does("listens"))],
    lunge: move("lunge", "Falls on you", "club", strikes(21)),
    rules: [{ is: "knocks", first: 4, at: 8, falls: 16, more: 8 }],
  }),

  // ---- bosses ----
  beast("number_nine", "Number Nine", {
    acts, hp: 580, role: "boss",
    moves: [move("drags", "Drags you in", "hook", strikes(8, 2)), move("shut", "Strikes through the gap", "bite", does("behind"), aside(5)), move("comes", "Comes out", "bite", strikes(4, 3)), move("fangs", "Fangs", "bite", strikes(7, 5))],
    lunge: move("lunge", "Out at you", "bite", strikes(5, 4)),
    rules: [{ is: "door", on: "shut", each: 4, gap: 3 }, { is: "strikesFirst", name: TURN, deed: "it has used its Fangs", till: ["fangs"] }], grows: { drags: 4, comes: 3, fangs: 3, lunge: 2 },
  }),
  beast("robber", "The Robber", {
    acts, hp: 570, role: "boss",
    moves: [move("pinch", "Pinch", "hook", strikes(7, 2)), move("climbs", "Climbs", null, winds(), does("snatches")), move("drops", "Drops on you", "club", over(13), over(13)), move("pinches", "Pinch", "hook", strikes(6, 3))],
    lunge: move("lunge", "Reaches down", "hook", strikes(5, 4)),
    rules: [{ is: "robs", each: 3, drops: 80 }], grows: { pinch: 4, drops: 6, pinches: 2, lunge: 2 },
  }),
  beast("victualler", "The Victualler", {
    acts, hp: 560, role: "boss",
    moves: [move("ladle", "Ladle", "club", strikes(7, 3)), move("rakes", "Rakes the fire", "bite", aside(4, PAST), does("rakes", 2)), move("cleaver", "Cleaver", "hatchet", strikes(11, 3)), move("skewers", "Skewers", "knife", strikes(5, 5))],
    put: [move("eats", "Sits down to eat", "hook", past(35))],
    lunge: move("lunge", "Prods you", "hook", strikes(5, 4)),
    rules: [{ is: "cooks", at: 8, per: 10, eats: 35 }], grows: { ladle: 3, cleaver: 3, skewers: 2, lunge: 2 },
  }),
  beast("upholsterer", "The Upholsterer", {
    acts, hp: 530, role: "boss",
    // Much, little and what is between: neither no Shell nor all of it does for the three.
    moves: [move("cuts", "Cuts a piece", "knife", strikes(8, 2), does("names", 14)), move("folds", "Folds it round you", "hook", strikes(5, 3), does("names", 4)), move("tacks", "Tacks it down", "bite", strikes(4, 5), does("names", 10))],
    lunge: move("lunge", "Pins you", "bite", strikes(5, 4), does("names", 10)),
    rules: [{ is: "measures" }], grows: { cuts: 2, folds: 2, tacks: 1, lunge: 1 },
  }),
  beast("porter", "The Porter", {
    acts, hp: 450, role: "boss",
    moves: [move("nips", "Nips", "hook", strikes(5, 3)), move("sets", "Sets a trunk down on you", "club", strikes(15)), move("backs", "Backs into you", "club", strikes(4, 4))],
    lunge: move("lunge", "Reaches for you", "hook", strikes(5, 4)),
    rules: [{ is: "carries", each: 30 }], grows: { nips: 2, sets: 6, backs: 1, lunge: 1 },
  }),
];

/** What the beasts put in her deck. */
export const left2: CardDef[] = [
  { type: "junk", id: cardId(GRUB), name: "Grub in Your Shell", rarity: "special", leaves: "encounter", says: `When you draw it, it bites for ${GRUB_BITES}, past Shell. Moult with it in your hand and it goes out with the old shell.` },
];

/**
 * Beetles, Drill, Panels and Door open on a blow, and what they do quietly comes later: nearly every room was quiet on turn 1 and struck on
 * turn 2, so that to wait with the moult was a rule and no question (2026-12-23). Cellar, Corners and Tank opened so too kill a slow deck.
 * Of the rest the Men, the Chinches, and Earwig and Chinch have one way to open: each of them makes one move until something happens.
 * The Earwig and Blackbeetle have one too: the eggs hatch on turn 3, and the beetle's two bites look alike.
 *
 * Who comes in late here comes as turn 1 ends: as turn 2 did, a deck of that stop had the room empty by then and killed them as they stood in the door.
 * Let in from the third stop on, they ended 9 of 24 decks of a player who goes by habit at the Door and the Drill, and cost the strongest nothing (2026-12-25).
 * Chinches and Panels are as they were: more than half the decks lose something there already, or who came ended the poor ones.
 */
export const fights2: CaseDef[] = [
  // They wait for her to be bare, and the Wasp lays its grub where the Shell is thick.
  late(fight(2, "a2_men", "The Victualler's Men", "normal", "victuallers_man", "victuallers_man", "victuallers_man"), DEEP, { comes: ["sabre_wasp@drill"], after: 1 }),
  // A blow for each head is all the two of them want, and the Wasp lays where the Shell is thick.
  late(or(fight(2, "a2_beetles", "Two Blackbeetles", "normal", "blackbeetle@bites", "blackbeetle@bites"), "blackbeetle", "blackbeetle@feelers"), DEEP, { comes: ["sabre_wasp@drill"], after: 1 }),
  // Shell enough for the hook and the bite, and somebody comes who undoes it strap by strap.
  late(or(fight(2, "a2_cellar", "Spitter and Long-legs", "normal", "spitter", "long_legs@line"), "spitter@walks_up", "long_legs@hook"), DEEP, { comes: ["dubber@picks"] }),
  // The Men wait for her to be bare, and she can moult before they are ready. Here they have the mallet out as she walks in: Shell first.
  late(or(fight(2, "a2_tank", "Spitter and the Men", "normal", "spitter", "victuallers_man", "victuallers_man"), "spitter@bite", "victuallers_man", "victuallers_man"), DEEP, { opens: ["", "victuallers_man@opens", "victuallers_man@opens"] }),
  // The Man leaves her alone until somebody is dead or she is bare. So it matters what she has on when the first of these falls.
  late(or(fight(2, "a2_drill", "Dubber and Sabre Wasp", "normal", "dubber@picks", "sabre_wasp@drill"), "dubber", "sabre_wasp"), DEEP, { comes: ["victuallers_man"], after: 1 }),
  fight(2, "a2_chinches", "Two Chinches", "normal", "chinch", "chinch"),
  or(fight(2, "a2_panels", "Chinch and Sabre Wasp", "normal", "chinch", "sabre_wasp@drill"), "chinch", "sabre_wasp"),
  // The first two go down to small hits, one to dodge and one to take the head off. The third undoes what she wears meanwhile.
  late(or(fight(2, "a2_corners", "Long-legs and Blackbeetle", "normal", "long_legs@line", "blackbeetle@feelers"), "long_legs@reaches", "blackbeetle@bites"), DEEP, { comes: ["dubber"], after: 1 }),
  // The Shell she wants against two claws, sham or not, is what the Dubber undoes. The Wasp that came until 2026-12-25 cost a good deck 3 and a poor one 14; the Dubber 5 and 7.
  late(or(fight(2, "a2_door", "Two Chuckers-out", "normal", "chucker_out@boots", "chucker_out@boots"), "chucker_out@waves", "chucker_out@boots"), DEEP, { comes: ["dubber@picks"], after: 1 }),
  // The eggs want the Earwig dead by turn 3, and every second hit on the Long-legs misses.
  late(fight(2, "a2_clutch", "Earwig and Chinch", "normal", "earwig", "chinch"), DEEP, { comes: ["long_legs"], after: 1 }),
  // The claw wants Shell, the Dubber takes it off her, and the Chinch is hardly to be hurt before it has bitten through. The beetle that came until 2026-12-25 cost a good deck 3 and a poor one 16.
  late(or(fight(2, "a2_locks", "Dubber and Chucker-out", "normal", "dubber", "chucker_out"), "dubber@picks", "chucker_out@boots"), DEEP, { comes: ["chinch"], after: 1 }),
  // The eggs want the Earwig dead by turn 3, and what she wears against the three of them is what the Wasp lays in.
  late(fight(2, "a2_cavity", "Earwig and Blackbeetle", "normal", "earwig", "blackbeetle"), DEEP, { comes: ["sabre_wasp@drill"], after: 1 }),
  /*
   * On Hard somebody comes in on a hard fight here and in the King, and on three of the bosses, 2026-12-24 and -25. Alone they left a good deck all its health four times in
   * five, for a card a turn holds one foe in its place, and so it came by its relics for nothing. Who comes was tried on forty decks: whoever wants what
   * the other punishes. The Queue is enough by itself, and somebody at the Death-watch or at Number Nine's door ended poor decks and cost good ones little.
   */
  // The bang is double where the fist breaks her Shell, and the Dubber undoes it for him. The beetle that came in until 2026-12-25 cost a good
  // deck 1 health.
  late(fight(2, "a2_thumb", "Thumb-splitter", "elite", "thumb_splitter@folds"), 1, { comes: ["dubber@picks"], after: 3 }),
  fight(2, "a2_queue", "The Queue", "elite", ...suits),
  fight(2, "a2_deathwatch", "Death-watch", "elite", "death_watch"),
  fight(2, "a2_nine", "Number Nine", "boss", "number_nine@shut"),
  // He has her last card each turn, and the Spitter glues what is in her hand.
  late(fight(2, "a2_robber", "The Robber", "boss", "robber"), 1, { comes: ["spitter"], after: 3 }),
  // Shell reddens her for him, and his Men wait for her to be bare.
  late(fight(2, "a2_victualler", "The Victualler", "boss", "victualler"), 1, { comes: ["victuallers_man", "victuallers_man"], after: 3 }),
  fight(2, "a2_upholsterer", "The Upholsterer", "boss", "upholsterer"),
  // Every hit the beetle takes gives back no relic.
  late(fight(2, "a2_porter", "The Porter", "boss", "porter"), 1, { comes: ["blackbeetle@bites"], after: 3 }),
];
