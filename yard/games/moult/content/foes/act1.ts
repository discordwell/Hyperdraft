// Hanger Wood. Fifteen beasts, each with a question of its own; the design and what is true of each animal are in the
// notes. Numbers are Hard's.

import type { CaseDef, EnemyDef } from "../../../../packages/core/src/index.ts";
import { DEEP, TURN, ball, beast, cracks, does, fall, fight, grows, late, move, or, past, plates, strikes, winds } from "./kit.ts";

export const beasts1: EnemyDef[] = [
  // ---- ordinary ----
  // The first two stops of every run. 2026-12-23, the lead: they show without a word that a moult pays. The Watchman's first
  // charge is one that the shell she walks in with stops; then it lies there, cannot smell her, and is Cracked. The Trap-jaw
  // stings twice before it bites again. Both have the health for what a moult gives to be seen, on Regular too.
  beast("watchman", "Lousy Watchman", {
    hp: 96, regular: 90,
    moves: [move("wings", "Opens its wing-cases", null, winds()), move("charge", "Charge", "reach", strikes(10)), move("shove", "Shove", "club", strikes(8))],
    put: [move("back", "On its back", null, does("lies", 0))],
    lunge: move("lunge", "Barges", "club", strikes(14)),
    rules: [{ is: "topples", on: "charge" }], grows: { charge: 8 }, blind: ["back"],
  }),
  beast("trapjaw", "Trap-jaw", {
    hp: 68, regular: 66,
    moves: [move("jaws", "Jaws", "hook", strikes(10)), move("stings", "Stings, and draws its jaws open", "knife", strikes(6))],
    order: { opener: ["jaws", "stings", "stings"], cycle: ["jaws", "stings"] },
    put: [move("spent", "Jaws shut", null, does("spent", 0))],
    rules: [{ is: "springs", on: "jaws" }, { is: "nips", on: "jaws" }], grows: { jaws: 5 },
  }),
  beast("corpse_carrier", "Corpse-carrier", {
    hp: 24,
    moves: [move("stab", "Stab", "knife", strikes(9)), move("sticks", "Sticks on a body", null, does("body", 1))],
    order: { cycle: ["stab", "stab", "sticks"] },
    put: [move("without", "Has no body to stick on", null, does("lies", 0))],
    lunge: move("lunge", "Runs in", "knife", strikes(11)),
    rules: [{ is: "bodies", n: 3, each: 2 }],
  }),
  beast("bombardier", "Bombardier", {
    hp: 38,
    moves: [move("spray", "Spray", "water", strikes(10)), move("refills", "Refills", null, winds())],
    lunge: move("lunge", "Kicks", "club", strikes(9)),
    rules: [{ is: "heats", on: "spray", n: 3 }], grows: { spray: 2 },
  }),
  ...[["sexton", "Sexton"], ["sexton_hen", "Sexton's Wife"]].map(([id, name]) => beast(id!, name!, {
    hp: 30,
    moves: [move("bite", "Bite", "bite", strikes(7)), move("digs", "Digs", null, plates(8))],
    order: { cycle: ["bite", "bite", "digs"] },
    put: [move("buries", "Buries the dead", null, does("buries", 0))],
    lunge: move("lunge", "Rushes", "bite", strikes(8)),
    rules: [{ is: "buries", into: "grub", count: 3, bite: 10, lunge: 10 }],
  })),
  beast("grub", "Grub", { hp: 11, moves: [move("bite", "Bite", "bite", strikes(4))], rules: [{ is: "small" }] }),
  beast("ked", "Deer Ked", {
    hp: 20,
    moves: [move("bite", "Bite", "bite", strikes(4))],
    put: [move("drinks", "Drinks", "bite", past(4))],
    rules: [{ is: "stays", n: 4 }],
  }),
  beast("pismire", "Pismire", { hp: 17, moves: [move("bite", "Bite", "bite", strikes(3))], rules: [{ is: "smells", n: 2 }] }),
  beast("snail_hunter", "Snail-hunter", {
    hp: 38,
    moves: [move("nip", "Nip", "bite", strikes(7)), move("squeaks", "Squeaks", null, winds()), move("reaches", "Reaches in", "hook", past(12))],
    lunge: move("lunge", "Snaps", "bite", strikes(10)),
    rules: [{ is: "reaches" }], grows: { reaches: 2 },
  }),
  beast("squire", "Hedge Squire", {
    hp: 26,
    moves: [move("boathook", "Boathook", "hook", strikes(7)), move("watches", "Watches your back seam", null, does("watches", 0))],
    put: [move("swings", "Swings", "club", strikes(12))],
    lunge: move("lunge", "Runs at you", "hook", strikes(11)),
    rules: [{ is: "dresses" }],
  }),

  // ---- hard ----
  beast("antlion", "Ant-lion", {
    hp: 190, role: "elite",
    moves: [move("sand", "Flings sand", "earth", strikes(12))],
    put: [move("jaws", "Jaws", "hook", strikes(44))],
    rules: [{ is: "pit", from: 1, deep: 3, more: 2, sand: 2, bite: 44 }],
  }),
  beast("slater", "The Slater", {
    hp: 180, role: "elite",
    moves: [
      move("back", "Sheds the back half", "club", strikes(14), does("back", 0)), move("front", "Sheds the front half", "club", strikes(14), does("front", 0), does("feeds", 0)),
      move("leans", "Leans on you", "club", strikes(14), plates(20)),
    ],
    lunge: move("lunge", "Walks over you", "club", strikes(19)),
    rules: [{ is: "halves", wears: 20 }],
  }),
  beast("annis", "Annis Thrupp", {
    hp: 145, role: "elite",
    moves: [
      move("wedge", "Wedge", "hatchet", strikes(7), cracks(2)), move("mallet", "Mallet", "club", strikes(26)),
      move("pulls", "Pulls a plate off", null, does("strips", 10)), move("crusher", "Crusher", "club", strikes(13)),
    ],
    put: [
      move("cutter", "Cutter", "knife", strikes(5, 3)), move("waits", "Waits for your Shell", null, grows(3)),
      move("cutter2", "Cutter", "knife", strikes(6, 4)), move("kicks", "Kicks your legs away", "club", strikes(16), does("trips", 1)),
    ],
    rules: [{ is: "either", soft: { crusher: "cutter", wedge: "waits", mallet: "cutter2", pulls: "kicks" } }],
    grows: { crusher: 2, wedge: 2, mallet: 2, cutter: 1, cutter2: 1, kicks: 2 },
  }),

  // ---- bosses ----
  beast("stag", "The Stag", {
    hp: 310, role: "boss",
    moves: [
      move("shoulders", "Shoulders you", "club", strikes(14)), move("under", "Gets its horns under you", null, winds()),
      move("throws", "Throws you", "hook", fall()), move("lands", "Comes down on you", "club", strikes(15, 2)),
    ],
    put: [move("tosses", "Throws your old shell at you", "hook", does("tosses"), strikes(0))],
    lunge: move("lunge", "Hooks at you", "hook", strikes(18)),
    rules: [{ is: "throws", casts: true }, { is: "strikesFirst", name: TURN, deed: "it has thrown you or your old shell", till: ["throws", "tosses"] }], grows: { shoulders: 5, lands: 3, lunge: 4 },
  }),
  beast("wallfish", "The Wallfish", {
    hp: 285, role: "boss",
    moves: [move("rasps", "Rasps", "bite", strikes(14)), move("draws", "Draws back the dart", null, winds()), move("dart", "Dart", "knife", strikes(31)), move("rolls", "Rolls over you", "club", strikes(18))],
    put: [move("shut", "Shoots darts", "knife", strikes(8, 3)), move("out", "Comes out", null, does("out", 0))],
    lunge: move("lunge", "Rears and drops", "club", strikes(20)),
    rules: [{ is: "rasps", on: "rasps" }, { is: "lid", shell: 55, then: "rolls" }], grows: { rasps: 5, dart: 5, rolls: 5, lunge: 4 }, blind: ["shut", "out"],
  }),
  beast("hornet", "The Hornet", {
    hp: 250, role: "boss",
    moves: [move("bites", "Bites", "bite", strikes(5, 3)), move("circles", "Circles", null, winds()), move("sting", "Sting", "knife", strikes(21)), move("worries", "Bites", "bite", strikes(5, 4))],
    put: [move("carries", "Carries you off", "reach", strikes(14), past(24))],
    lunge: move("lunge", "Darts in", "bite", strikes(10, 2)),
    rules: [{ is: "limbs", left: 10 }, { is: "strikesFirst", name: TURN, deed: "it has stung you or carried you off", till: ["sting", "carries"] }], grows: { bites: 1, sting: 4, worries: 1, lunge: 1 },
  }),
  beast("dor", "The Dor", {
    hp: 360, role: "boss",
    moves: [move("rolls", "Rolls the ball back", null, does("rolls")), move("butts", "Butts you, and rolls", "club", strikes(15), does("rolls"))],
    put: [move("over", "Rolls the ball over you", "club", ball()), move("butts_over", "Butts you, and rolls the ball over you", "club", strikes(15), ball())],
    order: { cycle: ["rolls", "butts", "butts"] },
    rules: [{ is: "ball", far: 60, from: 30, back: 40, heavy: 30, more: 8, over: { rolls: "over", butts: "butts_over" } }], grows: { butts: 5, butts_over: 5 },
  }),
  beast("forty_legs", "Forty-legs", {
    hp: 300, role: "boss",
    // Its lunge is never less than its run: she would moult in front of it to be hit by fewer.
    moves: [move("runs", "Runs over you", "hook", strikes(1)), move("turns", "Turns and runs back", "hook", strikes(2)), move("sheds", "Sheds its skin", null, does("regrows", 3))],
    order: { cycle: ["runs", "turns", "sheds"] },
    lunge: move("lunge", "Runs at you", "hook", strikes(2)),
    rules: [{ is: "pairs", n: 15, none: "sheds" }], grows: { runs: 1, lunge: 1 },
  }),
];

/**
 * The Watchman and the Trap-jaw are the first two stops of every run and teach, so they open one way; so do the Pismires, who make one move.
 * On Hard five rooms open a run, and nobody joins the first two (mechanics/beasts.ts `isEarly`): from the third stop on somebody comes by the end of turn 2.
 * Who comes was picked by 36 early decks, six deals of each, through 24 such rooms: the five cost them 2 to 5 health.
 */
export const fights1: CaseDef[] = [
  // She sits in Shell until his charge is stopped. The Snail-hunter reaches past Shell. (A Ked, Squire, Sexton, Bombardier or Corpse-carrier: next to nothing.)
  late(fight(1, "a1_watchman", "Lousy Watchman", "normal", "watchman"), DEEP, { comes: ["snail_hunter"], soon: 1 }),
  // It wants one big blow out of a moult, and the cast of that moult is what the Squire comes for.
  late(fight(1, "a1_trapjaw", "Trap-jaw", "normal", "trapjaw"), DEEP, { comes: ["squire"], soon: 1 }),
  // On Hard these three open a run as often as those two. What gets past her Shell, and one who runs when she moults.
  fight(1, "a1_bitten", "Snail-hunter and Ked", "normal", "snail_hunter@squeaks", "ked"),
  late(fight(1, "a1_diggers", "Sexton and Ked", "normal", "sexton", "ked"), DEEP, { comes: ["bombardier@refills"], soon: 1 }),
  // One wide blow does for the two, and the Sexton buries what falls. (Nobody ever paid for the three alone: 100 of 100.)
  late(fight(1, "a1_seam", "Squire and Pismires", "normal", "pismire", "pismire", "squire@watches"), DEEP, { comes: ["sexton"], soon: 1, after: 3 }),
  // The Corpse-carrier wears their dead on its back.
  late(or(fight(1, "a1_heap", "Bombardier and Corpse-carrier", "normal", "bombardier@refills", "corpse_carrier"), "bombardier", "corpse_carrier@sticks"), DEEP, { comes: ["pismire", "pismire", "pismire"], soon: 2 }),
  // One big moult does for the pair. These two come for her while she is Soft from it. (A Ked came to a small deck too, for a day: killed, it was a
  // grave for the Sexton to fill, and it ended 12 of 34 fights of one who does not climb out yet, and none without it.)
  late(or(fight(1, "a1_sextons", "The Sextons", "normal", "sexton", "sexton_hen@digs"), "sexton", "sexton_hen"), DEEP, { comes: ["ked", "trapjaw"], after: 1 }),
  // One wide blow out of a big moult does for them all, and the cast of it is what the Squire comes for. A fifth pismire was too many: weak decks lost 3 of 24 fights, and none before.
  late(fight(1, "a1_pismires", "Four Pismires", "normal", "pismire", "pismire", "pismire", "pismire"), DEEP, { comes: ["squire"] }),
  // One Ked has her as she walks in: moult for little at once, or bear it. The cast of that moult is what the Squire is waiting for.
  late(or(fight(1, "a1_keds", "Squire and three Keds", "normal", "ked", "ked", "ked", "squire@watches"), "ked", "ked", "ked", "squire"), DEEP, { opens: ["ked@drinks"], comes: ["pismire", "snail_hunter"], soon: 1 }),
  // Both ask for Shell, or for a moult at the right moment; the Keds come for her when she is Soft.
  late(or(fight(1, "a1_longface", "Snail-hunter and Trap-jaw", "normal", "snail_hunter", "trapjaw@stings"), "snail_hunter@squeaks", "trapjaw"), DEEP, { comes: ["ked", "ked"] }),
  // These are got rid of by many small moults, and that is how the jaws would have her.
  late(or(fight(1, "a1_flies", "Snail-hunter and Keds", "normal", "snail_hunter@squeaks", "ked", "ked"), "snail_hunter", "ked", "ked"), DEEP, { comes: ["trapjaw"] }),
  // She sits in Shell here until the charge is stopped, and then strikes once, and the Snail-hunter reaches past Shell. (The Trap-jaw came with it for a
  // day, from turn 3 on wherever the room stood: it ended 47 of 50 fights of somebody who does not climb out yet, and cost one who knows 7 health.)
  late(or(fight(1, "a1_waiting", "Watchman and Squire", "normal", "watchman", "squire@watches"), "watchman@shove", "squire"), DEEP, { comes: ["snail_hunter@squeaks"] }),
  // These two want one big blow each. The blow that would do for two small ones springs the one and heats the other.
  late(or(fight(1, "a1_tempers", "Trap-jaw and Bombardier", "normal", "trapjaw", "bombardier@refills"), "trapjaw@stings", "bombardier"), DEEP, { comes: ["pismire", "pismire"], soon: 1 }),
  // He is at a grave as she walks in: moult or kill him, or three grubs come up. Nobody here minds how long she sits in Shell; the Snail-hunter does. (Two of them, and the picture held seven.)
  late(or(fight(1, "a1_widow", "Sexton and Corpse-carrier", "normal", "sexton", "corpse_carrier@sticks"), "sexton", "corpse_carrier"), DEEP, { opens: ["sexton@buries"], comes: ["snail_hunter@squeaks"], soon: 1 }),
  // Its spray falls before the fourth pismire bites: where they came together, ordinary decks lost 13 health here, and lose 6 so.
  late(or(fight(1, "a1_nest", "Pismires and Bombardier", "normal", "pismire", "pismire", "pismire", "bombardier@refills"), "pismire", "pismire", "pismire", "bombardier"), DEEP, { opens: ["", "", "", "bombardier@refills"], comes: ["pismire"] }),
  fight(1, "a1_antlion", "The Ant-lion", "elite", "antlion"),
  fight(1, "a1_slater", "The Slater", "elite", "slater"),
  fight(1, "a1_annis", "Annis Thrupp", "elite", "annis"),
  fight(1, "a1_stag", "The Stag", "boss", "stag"),
  fight(1, "a1_wallfish", "The Wallfish", "boss", "wallfish"),
  fight(1, "a1_hornet", "The Hornet", "boss", "hornet"),
  fight(1, "a1_dor", "The Dor", "boss", "dor"), fight(1, "a1_forty", "Forty-legs", "boss", "forty_legs"),
];
