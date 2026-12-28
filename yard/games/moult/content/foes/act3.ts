// The King. The palace is built over it, and everybody at court lives off it in one way or another. The design and what
// is true of each animal are in the notes. Numbers are Hard's.

import type { ActionDef, CardDef, CaseDef, EnemyDef } from "../../../../packages/core/src/index.ts";
import { DEEP, TURN, aside, ball, beast, cracks, does, fall, fight, grows, guards, late, leaks, move, numbs, or, over, past, plates, strikes, winds } from "./kit.ts";
import { OVER, PAST } from "../../mechanics/beasts.ts";
import { OFFER } from "../../mechanics/beasts/loy.ts";
import { atLeast, card, does as own, worn } from "../cards/kit.ts";

const acts = [3] as const;
/** What stands there and gains nothing as a fight drags on, and what goes when nobody but these is left. */
const thing = (...these: string[]) => [{ is: "young" as const }, ...(these.length === 0 ? [] : [{ is: "goesWith" as const, these }])];

/** The Tongue's moves, and each of them again with the guards. */
const LICKS = [move("licks", "Licks", "reach", strikes(9, 3)), move("swells", "Swells", null, does("mends", 25)), move("laps", "Licks", "reach", strikes(12, 4)), move("feet", "Works its feet", "hook", strikes(9, 5))];
const guarded = (m: ActionDef): ActionDef => move(`${m.id}_g`, `${m.name}, and the guards`, m.how ?? "reach", ...m.effect, guards(31));
const TONGUE = move("lunge", "Comes out at you", "reach", strikes(13, 3));

/** The Dowager at her three sizes: health, stick, Shell, skirts, lunge, and what she leaves standing.
 *  2026-12-24: a finished deck lost next to no health here, because every size fell Cracked before its first blow. So the last one is held until
 *  it has struck once, and breaking the second means having Shell for that. */
const SIZES = [[200, 14, 23, 8, 12, 39], [280, 24, 39, 11, 19, 62], [380, 36, 46, 16, 27, 0]] as const;

/** The shell Loy fell out of comes down on her; he does not strike. */
const COMES_DOWN = [move("tumbles_king", "The King's shell comes down", "earth", strikes(11, 5)), move("tumbles", "The shell comes down", "earth", strikes(13, 5))];

export const beasts3: EnemyDef[] = [
  // ---- ordinary ----
  // 2026-12-25: each of these hit about a sixth harder. Of the first runs on Hard that got this far, three in ten ended at the act's first two stops, where a
  // room took 23 health.
  // It sprays with its tail over its back, and that comes down behind whatever stands in front of her. 2026-12-23: a standing cast of 77 to 103 Shell answered everything that came late.
  // With 205 health, a spray of 15 and claws of 13 it and the Taster ended 6 of 36 who go by habit at the act's second stop, and 1 of 40 strongest
  // (2026-12-25).
  beast("vinegaroon", "Vinegaroon", {
    acts, hp: 180,
    moves: [move("lifts", "Lifts its tail", null, winds()), move("sprays", "Sprays", "water", over(11, 3)), move("claws", "Claws", "hook", strikes(9, 3))],
    lunge: move("lunge", "Claws", "hook", strikes(9, 3)),
    rules: [{ is: "squirts", on: "lifts" }], grows: { sprays: 2 },
  }),
  // Until 2026-12-25 it had 110 health and hooked for 9: three of them at the first two stops ended 16 of the 54 first runs on Hard that met them, and
  // the Two Coursers beside them 2 of 40. The decks of those runs, set before them again, lose a third as often to these.
  beast("seam_louse", "Gentleman of the Seam", {
    acts, hp: 90,
    moves: [move("hooks", "Hooks", "hook", strikes(7))],
    rules: [{ is: "drinks", might: 2 }],
  }),
  // Until 2026-12-25 it had 140 health and ran for 8 a blow. Two of them and three Gentlemen are the first two stops, and took 45 of the 56 health a first
  // run on Hard comes in with (players). The decks of those runs, set before them again, lose half as often to these.
  beast("courser", "Courser", {
    acts, hp: 115,
    moves: [move("looks", "Stops and looks", "bite", does("looks"), aside(8)), move("runs", "Runs you down", "bite", strikes(6, 3)), move("runs_on", "Runs you down", "bite", strikes(6, 3))],
    rules: [{ is: "courses", on: "looks", under: 15, least: 20 }, { is: "strikesFirst", name: TURN, deed: "it has run you down", till: ["runs", "runs_on"], last: true }],
  }),
  // 39 as three knocks, and open as she walks in (the fights below). 2026-12-23: it stood shut on turn 1, and from turn 2 on every hit of a late deck is one of 20, which shuts it for nothing; one Miss took all of the 39.
  beast("doorhead", "Doorhead", {
    acts, hp: 165,
    moves: [move("shut", "Stands shut", null, does("stands")), move("butts", "Butts", "club", strikes(11, 3))],
    rules: [{ is: "doors", on: "shut", then: "butts", shell: 25, least: 20 }],
  }),
  beast("master_gunner", "Master Gunner", {
    acts, hp: 225,
    moves: [move("loads", "Loads", null, does("loads", 20))],
    put: [move("fires", "Fires", "gun", strikes(20))],
    lunge: move("lunge", "Fires", "gun", strikes(20)),
    rules: [{ is: "loads", on: "loads", n: 20, full: 3 }, { is: "lit", on: "fires", n: 20 }],
  }),
  // With 205 health and a razor of 42 the Stall ended 8 of the 25 who go by habit that met it, and 1 of the 36 strongest (players, 2026-12-25).
  beast("barber_surgeon", "Barber-Surgeon", {
    acts, hp: 180,
    moves: [move("trims", "Takes one off", "knife", aside(8), does("trims"))],
    put: [move("sews", "Takes one off and sews you up", "knife", aside(8), does("trims"), does("sews")), move("razor", "Razor", "knife", strikes(31))],
    rules: [{ is: "barbers" }, { is: "sews", on: "sews" }],
  }),
  beast("taster", "Taster", {
    acts, hp: 170,
    moves: [move("whets", "Wipes its fork", null, grows(3)), move("fork", "Fork", "knife", strikes(20)), move("forks", "Fork", "knife", strikes(20)), move("wipes", "Wipes its mouth", null, does("mends", 15))],
    order: { opener: ["whets"], cycle: ["fork", "forks", "wipes"] },
    lunge: move("lunge", "Fork", "knife", strikes(24)),
    rules: [{ is: "tastes" }],
  }),
  // Two blows of 20 and 225 health: with the Petitioner before him he ended 5 of 16 by habit and none of 18 strongest, with the Barber-Surgeon 5 of 9
  // and 2 of 12 (players, 2026-12-25).
  beast("headsman", "Headsman", {
    acts, hp: 200,
    moves: [move("sways", "Sways", "hatchet", winds(), aside(9), aside(14, PAST)), move("strikes", "Strikes", "hatchet", strikes(15, 2)), move("holds", "Holds on", "hook", strikes(15, 2))],
    put: [move("spares", "Sways", "hatchet", winds(), aside(9), does("cutsOther", 14))],
    lunge: move("lunge", "Strikes", "hatchet", strikes(14, 2)),
    rules: [{ is: "worst", on: "sways", n: 14 }], grows: { strikes: 3 },
  }),
  // Once it is on her arm no cast stands between them.
  beast("petitioner", "Petitioner", {
    acts, hp: 120,
    moves: [move("waves", "Waves", null, does("waves", 9))],
    put: [move("sucks", "Drinks", "bite", past(10, 1, OVER))],
    rules: [{ is: "begs", n: 12, more: 3, deep: 25 }], grows: { sucks: 3 },
  }),

  // ---- hard ----
  beast("sir_aubrey", "Sir Aubrey, Brooding", {
    acts, hp: 300, role: "elite",
    moves: [move("sword", "Sword", "knife", strikes(12, 3)), move("fans", "Fans it", "knife", aside(9), does("fans", 25)), move("cuts", "Sword", "knife", strikes(13, 3)), move("cuts_twice", "Sword", "knife", strikes(11, 4))],
    lunge: move("lunge", "Sword", "knife", strikes(12, 3)),
    rules: [{ is: "minds", what: "sac", every: 2 }],
  }),
  beast("sac", "The Sac", {
    acts, hp: 165, role: "elite",
    moves: [move("lies", "Lies there", null, does("still"))],
    put: [move("feeds", "Feeds", "bite", past(15))],
    rules: [{ is: "roots", in: "sir_aubrey", shell: 20, n: 15, more: 2, bursts: 6, ripe: 7 }, ...thing()], grows: { feeds: 2 },
  }),
  beast("bet_hannaway", "Bet Hannaway", {
    acts, hp: 430, role: "elite",
    moves: [move("left", "Left", "bite", strikes(9, 3), leaks(4)), move("right", "Right", "bite", strikes(12, 3), numbs(2)), move("covers", "Covers up", null, plates(25)), move("both", "Both", "bite", strikes(18, 4))],
    put: [move("slaps", "Slaps", "fist", strikes(7, 3))],
    lunge: move("lunge", "Straight left", "bite", strikes(15, 3)),
    rules: [{ is: "pair", of: "stinger" }], grows: { left: 2, right: 2, both: 2 },
  }),
  beast("stinger", "Stinger", { acts, hp: 68, role: "elite", moves: [move("lies", "Is held", null, does("still"))], rules: thing("stinger") }),
  beast("lord_left", "Lord of the Left Seam", {
    acts, hp: 170, role: "elite",
    moves: [move("hook", "Hook", "hook", strikes(18)), move("pours", "Pours vinegar", null, does("pours", 10)), move("hooks", "Hook", "hook", strikes(12, 3))],
    lunge: move("lunge", "Hook", "hook", strikes(26)), grows: { hook: 4, hooks: 2 },
  }),
  beast("lord_right", "Lord of the Right Seam", {
    acts, hp: 170, role: "elite",
    moves: [move("hook", "Hook", "hook", strikes(7, 2)), move("hook_on", "Hook", "hook", strikes(7, 2)), move("hooks", "Hook", "hook", strikes(12, 3))],
    grows: { hook: 2, hook_on: 2, hooks: 2 },
  }),
  beast("lord_nape", "Lord of the Nape", {
    acts, hp: 170, role: "elite",
    moves: [move("drinks", "Drinks", null, does("mends", 12)), move("hook", "Hook", "hook", strikes(9, 2)), move("drinks_on", "Drinks", "bite", aside(7), does("mends", 12))],
    lunge: move("lunge", "Hook", "hook", strikes(26)), grows: { hook: 4 },
    // His is the hardest blow of the three when the leg comes: he is there for it to come down on. 2026-12-23: the room was over before it came.
    rules: [{ is: "strikesFirst", name: TURN, deed: "the King's leg has come down once", till: ["scratches", "scrapes"], by: "kings_leg" }],
  }),
  beast("kings_leg", "The King's Leg", {
    acts, hp: 1, role: "elite",
    moves: [move("hangs", "Hangs there", null, does("still")), move("comes", "Is coming", null, does("coming", 50)), move("scratches", "Scratches", "club", strikes(50))],
    put: [move("scrapes", "Scratches", null, does("scrapes", 50))],
    rules: [{ is: "scratches", on: "scratches", n: 50 }, ...thing("kings_leg")],
  }),

  // ---- before the King's door ----
  beast("kings_tongue", "The King's Tongue", {
    acts, hp: 560, role: "elite",
    moves: LICKS, put: [...LICKS, TONGUE].map(guarded), lunge: TONGUE,
    rules: [{ is: "orders", guards: 31, more: 4, grows: 4 }, { is: "strikesFirst", name: TURN, deed: "it has had a turn" }],
  }),
  ...SIZES.map(([hp, stick, shell, skirts, lunge], i) => beast(`dowager_${i + 1}`, "The Dowager", {
    acts, hp, role: "elite" as const,
    moves: [move("stick", "Stick", "club", strikes(stick, 2)), move("draws_up", "Draws itself up", null, plates(shell)), move("skirts", "Skirts", "club", strikes(skirts, 4))],
    put: [move("steps_out", "Steps out", null, does("eats"))],
    lunge: move("lunge", "Stick", "club", strikes(lunge, 3)),
    rules: [...(i < 2 ? [] : [{ is: "strikesFirst" as const, name: TURN, deed: "it has struck you once", till: ["stick", "lunge"] }]), { is: "climbsOut" as const, into: i < 2 ? `dowager_${i + 2}` : null, leaves: i < 2 ? `dowager_empty_${i + 1}` : null }],
  })),
  ...SIZES.slice(0, 2).map(([, , , , , hp], i) => beast(`dowager_empty_${i + 1}`, "The empty one", {
    acts, hp, role: "elite" as const, moves: [move("stands", "Stands there", null, does("still"))], rules: [{ is: "empty" as const }, ...thing("dowager_empty_1", "dowager_empty_2")],
  })),
  beast("king_at_nineteen", "The King at Nineteen", {
    acts, hp: 1, role: "elite", moves: [move("stands", "Is worked from inside", null, does("still"))],
    rules: [{ is: "suit", shell: 60 }, ...thing("king_at_nineteen")],
  }),
  beast("lord_claw", "Lord at the Claw", {
    acts, hp: 165, role: "elite",
    moves: [move("lifts", "Lifts the claw", null, winds()), move("falls", "Lets it fall", "club", strikes(18, 2))],
    put: [move("pulls", "Pulls", "club", strikes(23), winds()), move("kneels", "Is on its knees", null, does("still"))],
    rules: [{ is: "levers", n: 23, grows: {}, draws: true }, { is: "strikesFirst", name: TURN, deed: "the claw has come down once", whom: "the Lord at the Claw", till: ["falls"] }], grows: { falls: 2 },
  }),
  beast("lord_legs", "Lord at the Legs", {
    acts, hp: 165, role: "elite",
    moves: [move("tramples", "Tramples", "club", strikes(8, 3)), move("treads", "Tramples", "club", strikes(7, 2))],
    order: { opener: ["tramples"], cycle: ["treads"] },
    put: [move("pulls", "Pulls", "club", strikes(23)), move("kneels", "Is on its knees", null, does("still"))],
    rules: [{ is: "levers", n: 23, grows: { treads: 2 } }],
  }),
  beast("lord_head", "Lord in the Head", {
    acts, hp: 165, role: "elite",
    moves: [move("visor", "Shuts the visor", null, does("visor", 30)), move("bites", "Bites", "bite", strikes(10), cracks(1))],
    put: [move("pulls", "Pulls", "club", strikes(23)), move("kneels", "Is on its knees", null, does("still"))],
    rules: [{ is: "levers", n: 23, grows: { bites: 4 } }],
  }),

  // ---- Perkin Loy: the King's shell, whatever she broke before, her own, and the man (mechanics/beasts/loy.ts) ----
  beast("loy_king", "Loy in the King's shell", {
    acts, hp: 250, role: "boss",
    moves: [move("ropes", "Takes up the ropes", "club", does("ropes"), aside(9)), move("drags", "Drags a leg", "club", strikes(10, 4)), move("lifts", "Lifts the arm", "fist", winds(), aside(9)), move("arm", "The arm", "club", strikes(22, 2))],
    order: { opener: ["ropes"], cycle: ["drags", "lifts", "arm"] },
    lunge: move("lunge", "Swings a leg", "club", strikes(10, 5)),
    rules: [{ is: "wears", far: true }, { is: "knows" }], grows: { drags: 2, arm: 4 },
  }),
  beast("loy_number_nine", "Loy in Number Nine", {
    acts, hp: 285, role: "boss",
    moves: [move("shut", "Strikes through the gap", "bite", does("behind"), aside(10)), move("comes", "Comes out", "bite", strikes(8, 4)), move("fangs", "Fangs", "bite", strikes(15, 5))],
    lunge: move("lunge", "Out at you", "bite", strikes(10, 5)),
    rules: [{ is: "wears" }, { is: "knows" }, { is: "door", on: "shut", each: 2, gap: 3 }, { is: "strikesFirst" }], grows: { comes: 2, fangs: 2 },
  }),
  beast("loy_robber", "Loy in the Robber", {
    acts, hp: 285, role: "boss",
    moves: [move("pinch", "Pinch", "hook", strikes(14, 4)), move("climbs", "Climbs", null, winds(), does("snatches")), move("drops", "Drops on you", "club", over(66))],
    lunge: move("lunge", "Reaches down", "hook", strikes(10, 5)),
    rules: [{ is: "wears" }, { is: "knows" }, { is: "robs", each: 2, drops: null }, { is: "strikesFirst" }], grows: { pinch: 3, drops: 10 },
  }),
  beast("loy_victualler", "Loy in the Victualler", {
    acts, hp: 285, role: "boss",
    moves: [move("ladle", "Ladle", "club", strikes(14, 4)), move("rakes", "Rakes the fire", "bite", aside(9, PAST), does("rakes", 2)), move("cleaver", "Cleaver", "hatchet", strikes(24, 3))],
    put: [move("eats", "Sits down to eat", "hook", past(63))],
    lunge: move("lunge", "Prods you", "hook", strikes(10, 5)),
    rules: [{ is: "wears" }, { is: "knows" }, { is: "cooks", at: 8, per: 10, eats: 63 }, { is: "strikesFirst" }], grows: { ladle: 3, cleaver: 3 },
  }),
  beast("loy_stag", "Loy in the Stag", {
    acts, hp: 225, role: "boss",
    moves: [move("under", "Gets its horns under you", "hook", winds(), aside(8)), move("throws", "Throws you", "hook", fall()), move("lands", "Comes down on you", "club", strikes(21, 4))],
    lunge: move("lunge", "Hooks at you", "hook", strikes(13, 5)),
    rules: [{ is: "wears", stops: true }, { is: "knows" }, { is: "throws" }, { is: "strikesFirst" }], grows: { lands: 3 },
  }),
  beast("loy_wallfish", "Loy in the Wallfish", {
    acts, hp: 225, role: "boss",
    moves: [move("rasps", "Rasps", "bite", strikes(13, 4)), move("draws", "Draws back the dart", "bite", winds(), aside(8)), move("dart", "Dart", "knife", strikes(26, 3))],
    lunge: move("lunge", "Rears and drops", "club", strikes(13, 5)),
    rules: [{ is: "wears", stops: true }, { is: "knows" }, { is: "rasps", on: "rasps" }, { is: "strikesFirst" }], grows: { rasps: 2, dart: 3 },
  }),
  beast("loy_hornet", "Loy in the Hornet", {
    acts, hp: 225, role: "boss",
    moves: [move("bites", "Bites", "bite", strikes(15, 4)), move("circles", "Circles", "bite", winds(), aside(8)), move("sting", "Sting", "knife", strikes(22, 3))],
    put: [move("carries", "Carries you off", "reach", strikes(25), past(33))],
    lunge: move("lunge", "Darts in", "bite", strikes(13, 5)),
    rules: [{ is: "wears", stops: true }, { is: "knows" }, { is: "limbs", left: 10 }, { is: "strikesFirst" }], grows: { bites: 1, sting: 3 },
  }),
  beast("loy_dor", "Loy in the Dor", {
    acts, hp: 225, role: "boss",
    moves: [move("butts", "Butts you, and rolls", "club", strikes(10, 4), does("rolls")), move("rolls", "Rolls the ball back", null, does("rolls"))],
    put: [move("over", "Rolls the ball over you", "club", ball()), move("butts_over", "Butts you, and rolls the ball over you", "club", strikes(10, 4), ball())],
    order: { cycle: ["butts", "rolls"] },
    rules: [{ is: "wears", stops: true }, { is: "knows" }, { is: "ball", far: 120, from: 30, back: 80, heavy: 40, more: 10, over: { rolls: "over", butts: "butts_over" } }, { is: "strikesFirst" }], grows: { butts: 2, butts_over: 2 },
  }),
  beast("loy_forty_legs", "Loy in Forty-legs", {
    acts, hp: 225, role: "boss",
    moves: [move("runs", "Runs over you", "hook", strikes(4)), move("turns", "Turns and runs back", "hook", strikes(5)), move("sheds", "Sheds its skin", null, does("regrows", 5))],
    order: { cycle: ["runs", "turns", "sheds"] },
    lunge: move("lunge", "Runs at you", "hook", strikes(5)),
    rules: [{ is: "wears", stops: true }, { is: "knows" }, { is: "pairs", n: 15, none: "sheds" }, { is: "strikesFirst" }], grows: { runs: 1 },
  }),
  beast("loy_upholsterer", "Loy in the Upholsterer", {
    acts, hp: 285, role: "boss",
    moves: [move("cuts", "Cuts a piece", "knife", strikes(16, 3), does("names", 18)), move("folds", "Folds it round you", "hook", strikes(13, 4), does("names", 5))],
    lunge: move("lunge", "Pins you", "bite", strikes(10, 5), does("names", 12)),
    rules: [{ is: "wears" }, { is: "knows" }, { is: "measures", who: "Loy" }, { is: "strikesFirst" }], grows: { cuts: 3, folds: 2 },
  }),
  beast("loy_porter", "Loy in the Porter", {
    acts, hp: 285, role: "boss",
    moves: [move("nips", "Nips", "hook", strikes(13, 4)), move("sets", "Sets a trunk down on you", "club", strikes(50))],
    lunge: move("lunge", "Reaches for you", "hook", strikes(10, 5)),
    rules: [{ is: "wears" }, { is: "knows" }, { is: "carries", each: 20, who: "Loy" }, { is: "strikesFirst" }], grows: { nips: 2, sets: 8 },
  }),
  beast("loy_her", "Loy in your old shell", {
    acts, hp: 370, role: "boss",
    moves: [
      move("cuts", "Cut, Cut, Plate", "hatchet", strikes(20, 2), plates(18)), move("plates", "Plate, Plate, Cut", "hatchet", strikes(20), plates(36)),
      move("crusher", "Climbs out, Crusher", "club", does("sheds"), strikes(40)), move("leaves", "Leave Him the Arm, Cut, Plate", "hook", strikes(37), strikes(20), plates(18)),
    ],
    put: COMES_DOWN,
    rules: [{ is: "wears", last: true }, { is: "copies", on: "crusher", times: 3 }, { is: "mended" }, { is: "knows", but: ["tumbles", "tumbles_king"] }, { is: "strikesFirst", but: ["tumbles", "tumbles_king"] }],
  }),
  beast("loy_cast", "Loy in your old shell", { acts, hp: 30, role: "boss", moves: [move("pokes", "Boathook", "reach", strikes(26))], rules: [{ is: "wears", light: true }, { is: "knows" }], grows: { pokes: 4 } }),
  beast("loy_open", "Perkin Loy", {
    acts, hp: 215, role: "boss",
    moves: [move("runs", "Runs", null, does("runs"))],
    put: [
      ...COMES_DOWN,
      move("takes_cast", "Boathook", "reach", strikes(30), does("takes_cast")),
    ],
    // Out there nothing asked for Shell: one relic had the boathook miss, and 13 turns in four shells took nothing (a hand, 2026-12-24).
    rules: [{ is: "runs" }, { is: "knows", but: ["tumbles", "tumbles_king"] }, ...thing()],
  }),
  // Card for card: the same shell, and Loy in it from the start.
  // 1500 health here and 2400 for the squire, in thirds, until 2026-12-25: a deck of a first run does some 100 damage a turn by then, and on Regular 20 of the 28
  // that got to Loy were beaten there. The best decks went through a third a turn, so there are four parts now.
  beast("loy_you", "Loy in your old shell", {
    acts, hp: 900, role: "boss",
    // Two at the least: a relic that has the first hit of a turn miss (Oiled Silk) made doing nothing safe for as long as she liked.
    moves: [move("follows", "Card for card", "hatchet", strikes(17, 2), does("dons", 12))],
    rules: [{ is: "follows" }, { is: "knows" }, { is: "steps", parts: 4 }], grows: { follows: 3 },
  }),
  // Her squire: in the apron with the boathook till turn five, then in what she handed over, with the health that is left.
  beast("loy_squire", "Loy, your squire", {
    acts, hp: 1300, role: "boss",
    moves: [move("hook", "Boathook", "reach", strikes(20, 2))],
    rules: [{ is: "offers", times: 3, on: 5 }, { is: "knows" }, { is: "steps", parts: 4 }], grows: { hook: 3 },
  }),
  // Two blows, as every one of Loy's: at one of 100 a single Slip or Miss was the answer, and the best decks lost nothing to it (2026-12-24).
  beast("loy_dressed", "Loy in your Shell", {
    acts, hp: 1300, role: "boss",
    moves: [move("all", "Your old claw", "club", strikes(40, 2)), move("cuts", "Cut, Cut", "hatchet", strikes(36, 2))],
    order: { opener: ["all"], cycle: ["cuts"] },
    rules: [{ is: "dressed", all: "all" }, { is: "knows" }, { is: "steps", parts: 4 }], grows: { cuts: 4 },
  }),
  beast("loy", "Perkin Loy", { acts, hp: 1, role: "boss", moves: [move("goes", "Gets up and goes", null, does("departs"))], put: [move("sits", "Sits there", null, does("sits"))], rules: [{ is: "sits" }, ...thing()] }),
];

/** What Loy asks of her as her squire: a card in her hand for the length of that fight. */
const TAKES = 8;
export const left3: CardDef[] = [
  card(OFFER, "Give Loy Some Shell", "special", 0, () => [own("gives", TAKES)], "Loy takes #0 Shell off you. Gain 1 energy.", { needs: () => ({ is: atLeast(worn, TAKES), why: `You have less than ${TAKES} Shell.` }) }),
];

/**
 * Coursers open on a blow, as Passage and Kennels do (act2.ts `fights2`). Vinegar, Corridor and Petitions opened so kill too many.
 * The Seam and the Stall have one way to open, as their Gentlemen make one move; the Chair killed more both other ways.
 * The Passage has one too: with its other opening, the tail lifted first, to moult on turn 2 was the rule.
 */
/**
 * Somebody more comes from stop 7 on (`DEEP`), as in the act before. Until 2026-12-25 it was stop 4, and one more hit for every blow from stop 5
 * (mechanics/beasts.ts `HITS_MORE`): 13 of the 25 runs of the player by habit that ended in this act's rooms ended at those two stops. Who comes
 * was tried on the decks that lose least here, until a third to a half of them lost something in a room and hardly any died. Vinegar is as it was
 * at every stop: enough lose something there.
 */

export const fights3: CaseDef[] = [
  // All three want hitting before she moults, and the Petitioner comes for whoever keeps thick Shell on meanwhile. From the third stop on: the
  // three alone ended nobody and cost a good deck 3 (players, 2026-12-25); with it, at the first two stops, 7 of 21 first runs ended. As turn 1 ended, the Petitioner ended 10 of 38 who go by
  // habit; as turn 3 does, it still costs a good deck 15.
  late(fight(3, "a3_seam", "Three Gentlemen of the Seam", "normal", "seam_louse", "seam_louse", "seam_louse"), 3, { comes: ["petitioner"], after: 3 }),
  // The runs want thick Shell, and thick Shell brings the Petitioner on to her arm. It comes from the third stop on: at the second, 2 of 4 first
  // runs ended with it there (2026-12-25). The two alone cost nobody who plays well anything (2026-12-24, 36 of 41). The Barber-Surgeon who came until 2026-12-25 ended 9 of 17 who go by habit there.
  late(or(fight(3, "a3_coursers", "Two Coursers", "normal", "courser@runs", "courser@runs_on"), "courser", "courser"), 3, { comes: ["petitioner"], after: 1, strikes: true }),
  or(fight(3, "a3_vinegar", "Vinegaroon and Taster", "normal", "vinegaroon", "taster"), "vinegaroon", "taster@forks"),
  // The Doorhead opens to a hit of 20 or more, and the Gentleman drinks the Might that makes it one.
  late(fight(3, "a3_passage", "Doorhead and Vinegaroon", "normal", "doorhead@butts", "vinegaroon@claws"), DEEP, { comes: ["seam_louse"], after: 1, strikes: true }),
  // She waits for the door to open and keeps her Shell for the shot, and the Gentleman wants hitting all that while. The Barber-Surgeon who came until
  // 2026-12-25 cost a good deck no more, and one that is played by habit half as much again.
  late(or(fight(3, "a3_embrasure", "Doorhead and Master Gunner", "normal", "doorhead@butts", "master_gunner"), "doorhead@butts", "master_gunner@0"), DEEP, { comes: ["seam_louse"], after: 1, strikes: true }),
  // The axe wants thick Shell and the razor a quick end; a moult, or thick Shell, brings the Petitioner on to her arm.
  late(fight(3, "a3_chair", "Barber-Surgeon and Headsman", "normal", "barber_surgeon", "headsman"), DEEP, { comes: ["petitioner"], after: 1, strikes: true }),
  // She may not touch the one, and has to be quick with the other: the Courser is not to be killed before it has run.
  late(or(fight(3, "a3_corridor", "Petitioner and Headsman", "normal", "petitioner", "headsman"), "petitioner", "headsman@holds"), DEEP, { comes: ["courser@runs"], after: 1, strikes: true }),
  // The shot wants all her Shell kept for it, and thick Shell brings the Petitioner on to her arm. The Courser ran in here a turn earlier until
  // 2026-12-24 and ended 82 of 108 fights of 54 decks, all their health on: twice what the other rooms did. The Petitioner ends 36.
  late(or(fight(3, "a3_battery", "Master Gunner and two Gentlemen", "normal", "master_gunner", "seam_louse", "seam_louse"), "master_gunner@0", "seam_louse", "seam_louse"), DEEP, { comes: ["petitioner"] }),
  // With both Gentlemen there from the start it was the second or third thing met in the act and cost people who go by habit 36 of 68 health, twice what
  // the rooms beside it did, and ended 12 of 33 (2026-12-25). With the second of them later it costs 16.
  late(fight(3, "a3_stall", "Barber-Surgeon and Gentleman", "normal", "barber_surgeon", "seam_louse"), DEEP, { comes: ["seam_louse"], after: 1, strikes: true }),
  // Both want her thick, and thick Shell or a moult brings the Petitioner on to her arm.
  late(or(fight(3, "a3_table", "Taster and Headsman", "normal", "taster", "headsman"), "taster@forks", "headsman"), DEEP, { comes: ["petitioner"], after: 1, strikes: true }),
  // One great blow does for the Petitioner before it can take hold, and the Taster eats the first card of a turn.
  late(or(fight(3, "a3_petitions", "Petitioner and Courser", "normal", "petitioner", "courser"), "petitioner", "courser@runs_on"), DEEP, { comes: ["taster@fork"], after: 1, strikes: true }),
  // The claws and the runs each want an answer in the turn they come, and the Gentleman drinks what she has made meanwhile. (The Barber-Surgeon until
  // 2026-12-25: 10 of 11 decks played by habit ended.)
  late(or(fight(3, "a3_kennels", "Courser and Vinegaroon", "normal", "courser", "vinegaroon@claws"), "courser", "vinegaroon"), DEEP, { comes: ["seam_louse"], after: 1, strikes: true }),
  // Company at the hard fights, as in act2.ts, but as turn 3 ends: as turn 1 did, those with Sir Aubrey, the Dowager and the King at Nineteen ended 13
  // of 38 by habit and 9 of 57 strongest (2026-12-25). This one sprays off what she wears against the sword.
  late(fight(3, "a3_aubrey", "Sir Aubrey, Brooding", "elite", "sir_aubrey", "sac"), 1, { comes: ["vinegaroon@claws"], after: 3, strikes: true }),
  // Her second. He takes the limbs she would have both Stingers down with. As turn 2 ended she and he ended 4 of 9 by habit and none of 13 strongest
  // (players, 2026-12-25); as turn 3 does, none of 5, and it cost them 12 health.
  late(fight(3, "a3_boxer", "Bet Hannaway, the King's Boxer", "elite", "bet_hannaway", "stinger", "stinger"), 1, { comes: ["barber_surgeon"], after: 3, strikes: true }),
  // Thick Shell answers the leg, and brings the Petitioner on to her arm.
  late(fight(3, "a3_back", "The King Scratches", "elite", "lord_left", "lord_right", "lord_nape", "kings_leg@comes"), 1, { comes: ["petitioner"], after: 1, strikes: true }),
  // It gives its orders two at a time.
  fight(3, "a3_tongue", "The King's Tongue", "elite", "kings_tongue"),
  // Her Taster and the Petitioner came in on these two till 2026-12-25: they cost the strongest player 3 health and none, and ended 5 of the 6 first runs.
  fight(3, "a3_dowager", "The Dowager", "elite", "dowager_1"),
  fight(3, "a3_nineteen", "The King at Nineteen", "elite", "king_at_nineteen", "lord_claw", "lord_legs", "lord_head"),
  // A run draws one of these for its end. On the map it goes by its name, so each has its own.
  fight(3, "a3_loy", "Loy, in four shells", "boss", "loy_king"),
  fight(3, "a3_loy_you", "Loy, card for card", "boss", "loy_you"),
  fight(3, "a3_loy_squire", "Loy, your squire", "boss", "loy_squire"),
];
