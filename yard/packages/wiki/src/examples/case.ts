// Examples of the case track, enemies, the Scene, rivals and damage (bible
// part 1 sections 2.4, 2.5, 2.6, 2.15). Each starts inside a case with every
// shuffle and random pick stated.

import type { RunExample } from "@yard/core";
import { actionId, flagId, relicId } from "@yard/core";
import { act, after, card, endTurn, endTurnOptionalFirst, expect, inCase, play } from "./dsl.ts";

const punch = actionId("punch");

/** A Defeat way fills the moment its beat is open once the enemy it names has been defeated, even before; a defeated enemy gives nothing. */
export const defeatStep: RunExample = {
  kind: "run",
  id: "defeat-step",
  title: "A Defeat step, and what a defeat pays",
  teaches: [35, 58, 59],
  // Encounter v2 batch B4 (2026-12-04): a man who owes the Ragman pushes the cart and the yard bull waits on the wall;
  // Which cart asks 5, so the Typewriter lets three cards be spent.
  setup: inCase("the_ragmans_cart_act1", {
    // Haymaker (15, and 3 for each of Brass Knuckles' 2 Grit) puts the Ragpicker (18 HP since tune-attrition, 2026-12-05)
    // down in one hit, so the Typewriter still lets a third card be spent.
    relics: [relicId("typewriter"), relicId("brass_knuckles")],
    deck: [card("Haymaker", "haymaker"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck"), card("CaseFileB", "case_file")],
    shuffles: [["Haymaker", "CaseFile", "Snoop", "Duck", "CaseFileB"]],
    enemies: { Ragpicker: 1, Debtor: 2 },
  }),
  script: [
    expect({ check: "case", steps: [[0, 5], "open"] }),
    play("Haymaker", "Ragpicker"),
    expect({ check: "enemies", are: ["Debtor"] }, { check: "gold", is: 99 }, { check: "case", steps: [[0, 5], "open"] }),
    endTurn("CaseFile", "Snoop", "CaseFileB"),
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 1 }, { check: "gold", is: 115 }),
  ],
};

/** The hit that defeats the enemy the last step names fills it and closes the case at once; the rest of the card does nothing. */
export const lastHit: RunExample = {
  kind: "run",
  id: "the-last-hit",
  title: "The hit that closes a case",
  teaches: [67, 69],
  setup: inCase("the_ragmans_cart_act1", {
    relics: [relicId("typewriter")],
    deck: [
      card("JabA", "jab"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck"), card("CaseFileB", "case_file"),
      card("JabB", "jab"), card("Roundhouse", "roundhouse", true), card("RoughUp", "rough_up"), card("Gumshoe", "gumshoe"), card("Shot", "shot_of_rye"),
    ],
    shuffles: [["JabA", "CaseFile", "Snoop", "Duck", "CaseFileB", "JabB", "Roundhouse", "RoughUp", "Gumshoe", "Shot"]],
    enemies: { Ragpicker: 1, Debtor: 2 },
  }),
  script: [
    play("JabA", "Ragpicker"),
    endTurn("CaseFile", "Snoop", "CaseFileB"),
    after({ check: "case", steps: ["done", [0, 2]] }, { check: "enemyHp", enemy: "Ragpicker", is: 12 }),
    // Shot of Rye's energy pays for Rough Up and Roundhouse (tune-attrition, 2026-12-05: the Ragpicker holds 18 HP).
    play("Shot"),
    play("RoughUp", "Ragpicker"),
    expect({ check: "enemyHp", enemy: "Ragpicker", is: 3 }),
    // Roundhouse's hit on the Ragpicker fills The good coat's Defeat way, so the Debtor is never hit and nobody is Exposed.
    play("Roundhouse"),
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 2 }),
  ],
};

/**
 * A step's on-fill effect happens before the turn's other symbols move on; fleeing is defeat, and the Buzzard and the
 * road kid fleeing clears the room, so the next wave, the first yard bull, comes in at once; an optional step's flag.
 * Encounter v2 batch B2 (2026-12-04) staged the Jungle: the bulls come one at a time, the second on turn 4 or 5.
 */
export const onFillAndSwap: RunExample = {
  kind: "run",
  id: "on-fill-and-swap",
  title: "On-fill effects and a cleared room",
  teaches: [43, 54, 103, 104, 138, 180],
  setup: inCase("the_jungle_under_the_viaduct", {
    deck: [card("SweetTalk", "sweet_talk"), card("Shot", "shot_of_rye"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck")],
    shuffles: [
      ["SweetTalk", "Shot", "CaseFile", "Snoop", "Duck"],
      ["CaseFile", "Snoop", "SweetTalk", "Shot", "Duck"],
      ["SweetTalk", "Shot", "CaseFile", "Snoop", "Duck"],
      ["Duck", "SweetTalk", "Shot", "CaseFile", "Snoop"],
      ["Shot", "SweetTalk", "Duck", "CaseFile", "Snoop"],
    ],
    // The last wave, a bull and his stoolie, comes on turn 5 by its coin (wave 3: wave 0 is the razor man the calendar
    // brings from day 9, rule 185, and brings no one here).
    coins: [{ wave: 3, later: true }],
    enemies: { Buzzard: 1, Kid: 2, BullA: 3, BullB: 4 },
  }),
  script: [
    expect({ check: "enemies", are: ["Buzzard", "Kid"] }),
    // Not a bull fills: the Buzzard and the kid flee, the room is cleared and the first yard bull comes in at once (rules
    // 138, 180). He came in during your turn, so he is just in: he sits this enemy turn out and shows his Raise the Lantern for the
    // next (rule 54; the owner, 2026-12-06, BRIEF 5.8: "they should not attack right away").
    endTurn("SweetTalk", "Shot"),
    after({ check: "case", steps: ["done", [0, 2], [0, 5]] }, { check: "enemies", are: ["BullA"] }, { check: "hp", is: 70 }),
    endTurnOptionalFirst("CaseFile", "Snoop"),
    // He lifts his lantern: nothing lands yet.
    after({ check: "hp", is: 70 }),
    expect({ check: "case", steps: ["done", "done", [0, 5]] }, { check: "turn", is: 3 }, { check: "flags", are: [flagId("tuesday_taught")] }),
    endTurn("SweetTalk", "Shot"),
    endTurn("Duck", "SweetTalk"),
    // The way out asks 5 (tune-attrition, 2026-12-05); the bull clubs for 11 as turn 3 ends and lifts his lantern again as
    // turn 4 ends, when his stoolie and the last bull come in. Closed on turn 5 before they act, and healed 5 (rule 96).
    endTurn("Shot", "SweetTalk"),
    expect({ check: "ended", result: "victory", way: "cracked" }, { check: "turn", is: 5 }, { check: "hp", is: 61 }, { check: "flags", are: [flagId("tuesday_taught")] }),
    act({ do: "skipCard" }),
    // Learning the marks gave a second card to choose (2026-12-06, BRIEF 5.14: every optional step pays something small).
    act({ do: "skipCard" }),
    expect({ check: "day", is: 4 }, { check: "flags", are: [flagId("tuesday_taught")] }),
  ],
};

/** A character's name over an enemy; an enemy that arrives later shows none; a coin puts the last wave on the first of its two turns, and the Scene tells it the turn before. */
export const castNames: RunExample = {
  kind: "run",
  id: "cast-names",
  title: "An enemy shown under a character's name, and a coin's wave",
  teaches: [146, 178, 179],
  setup: inCase("closing_time_at_the_anchor", {
    deck: [card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("CaseFile", "case_file"), card("Gumshoe", "gumshoe")],
    shuffles: [["Duck", "Snoop", "SweetTalk", "CaseFile", "Gumshoe"]],
    // Closing time, the last wave, is due on turn 4 or 5; its coin falls on 4, tossed as turn 3's intents show (rule 178).
    // It is wave 1: wave 0 is the barman the calendar brings from day 9 (rule 185), who brings no one here.
    coins: [{ wave: 1, later: false }],
    enemies: { Haller: 1, Friend: 2, G3: 3, G4: 4 },
  }),
  script: [
    expect({ check: "cast", enemy: "Haller", is: "Fritz Haller" }, { check: "cast", enemy: "Friend", is: null }, { check: "tell", is: null }),
    endTurn(),
    endTurn(),
    // tune-attrition (2026-12-05): the dockers at closing time, a Mugger and a Pickpocket.
    expect({ check: "turn", is: 3 }, { check: "intent", actor: "scene", is: "none" }, { check: "tell", is: "1 Mugger and 1 Pickpocket come in" }),
    endTurn(),
    after({ check: "enemies", are: ["Haller", "Friend", "G3", "G4"] }),
    expect({ check: "turn", is: 4 }, { check: "cast", enemy: "Haller", is: "Fritz Haller" }, { check: "cast", enemy: "G3", is: null }, { check: "cast", enemy: "G4", is: null }),
  ],
};

/** Every Goon in the study punches, whoever's he is. */
const studyPunches = [1, 2, 3, 4].flatMap((turn) => ["Goon", "Rung"].map((actor) => ({ actor, turn, action: punch })));

/** A defeated rival stops advancing its meter: the Butler down after he has fed the fire once. */
export const rivalDown: RunExample = {
  kind: "run",
  id: "rival-defeated",
  title: "A rival defeated",
  teaches: [62],
  setup: inCase("ashworth_study", {
    deck: [card("Haymaker", "haymaker"), card("Jab", "jab"), card("CrossRef", "cross_reference"), card("Gumshoe", "gumshoe"), card("Duck", "duck")],
    shuffles: Array.from({ length: 5 }, () => ["Haymaker", "Jab", "CrossRef", "Gumshoe", "Duck"]),
    picks: studyPunches,
    enemies: { Butler: 1, Goon: 2, Rung: 3 },
  }),
  script: [
    // His bell brings a Goon, and the turn after he feeds the fire.
    endTurn(),
    after({ check: "meter", is: 0 }, { check: "enemies", are: ["Butler", "Goon", "Rung"] }),
    endTurn(),
    after({ check: "meter", is: 1 }),
    play("Haymaker", "Butler"),
    play("Jab", "Butler"),
    expect({ check: "enemies", are: ["Goon", "Rung"] }),
    endTurn(),
    endTurn(),
    after({ check: "meter", is: 1 }, { check: "case", steps: [[0, 5], [0, 3]] }),
  ],
};

/** A rival's meter fills: its result happens once, and the case goes on. */
export const rivalFills: RunExample = {
  kind: "run",
  id: "rival-meter-fills",
  title: "A rival's meter fills",
  teaches: [61],
  setup: inCase("ashworth_study", {
    deck: [card("Duck", "duck"), card("Jab", "jab"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe")],
    shuffles: Array.from({ length: 5 }, () => ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"]),
    picks: studyPunches,
    enemies: { Butler: 1, Goon: 2, Rung: 3 },
  }),
  script: [
    // He reaches for the bell on turns 1 and 3, and feeds the fire on turns 2 and 4.
    endTurn(),
    endTurn(),
    endTurn(),
    after({ check: "meter", is: 1 }, { check: "case", steps: [[0, 5], [0, 3]] }),
    endTurn(),
    after({ check: "meter", is: 2 }, { check: "case", steps: [[0, 5], [0, 4]] }),
    expect({ check: "screen", is: "encounter" }, { check: "turn", is: 5 }, { check: "flags", are: [flagId("letter_burned")] }),
  ],
};

/** An effect's parts happen in the order written: the Exposed lands before the hits; a hit on several enemies lands on each, left to right, before the next hit. */
export const partsInOrder: RunExample = {
  kind: "run",
  id: "parts-in-order",
  title: "Parts in the order written, hits left to right",
  teaches: [67, 68],
  setup: inCase("ninth_street_shakedown", {
    deck: [card("SuckerPunch", "sucker_punch"), card("BarBrawl", "bar_brawl"), card("Duck", "duck"), card("Snoop", "snoop"), card("Jab", "jab")],
    shuffles: [["SuckerPunch", "BarBrawl", "Duck", "Snoop", "Jab"]],
    enemies: { Mugger: 1, Pickpocket: 2 },
  }),
  script: [
    play("SuckerPunch", "Pickpocket"),
    expect({ check: "status", unit: "Pickpocket", status: "exposed", is: 1 }, { check: "enemyHp", enemy: "Pickpocket", is: 6 }),
    play("BarBrawl"),
    expect({ check: "enemies", are: ["Mugger"] }, { check: "enemyHp", enemy: "Mugger", is: 20 }),
  ],
};

/**
 * The rest of a card's damage moves on once the enemy it targeted is down (2026-12-18, the owner, LN447: a repeat's later
 * firings are never lost): two Jabs leave the Pickpocket at 6, Flurry's first two hits put him down, and its last two
 * hit the Mugger.
 */
export const hitsMoveOn: RunExample = {
  kind: "run",
  id: "hits-move-on",
  title: "Hits that move on to the next enemy",
  teaches: [70],
  setup: inCase("ninth_street_shakedown", {
    deck: [card("JabA", "jab"), card("JabB", "jab"), card("Flurry", "flurry"), card("Duck", "duck"), card("Snoop", "snoop")],
    shuffles: [["JabA", "JabB", "Flurry", "Duck", "Snoop"]],
    enemies: { Mugger: 1, Pickpocket: 2 },
  }),
  script: [
    play("JabA", "Pickpocket"),
    play("JabB", "Pickpocket"),
    expect({ check: "enemyHp", enemy: "Pickpocket", is: 6 }, { check: "enemyHp", enemy: "Mugger", is: 32 }),
    play("Flurry", "Pickpocket"),
    expect({ check: "enemies", are: ["Mugger"] }, { check: "enemyHp", enemy: "Mugger", is: 26 }),
  ],
};

/** An intent that adds Junk: the Ragpicker's Rags. */
export const rags: RunExample = {
  kind: "run",
  id: "junk-from-an-intent",
  title: "An intent that adds Junk",
  teaches: [63],
  setup: inCase("the_ragmans_cart_act1", {
    deck: [card("Duck", "duck"), card("Jab", "jab"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe")],
    shuffles: [
      ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"],
      ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"],
    ],
    enemies: { Ragpicker: 1, Debtor: 2 },
  }),
  script: [
    endTurn(),
    expect({ check: "turn", is: 2 }, { check: "intent", actor: "Ragpicker", is: "Rags: adds a Bruise to your discard pile" }),
    endTurn(),
    after({ check: "pile", pile: "discard", is: ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe", "Bruise"] }),
    expect({ check: "deck", size: 6 }),
  ],
};

/** On Hard, elites have 10% more HP, rounded up; a minion beside them does not. */
export const hardCase: RunExample = {
  kind: "run",
  id: "hard-elite",
  title: "An elite case on Hard",
  teaches: [137],
  // From day 9 he is as ready as he gets.
  setup: inCase("big_sals_back_office", {
    difficulty: "hard",
    day: 9,
    deck: [card("Duck", "duck"), card("Jab", "jab"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe")],
    shuffles: [["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"], ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"]],
    enemies: { Goon: 1, Sal: 2 },
  }),
  script: [
    expect({ check: "enemyHp", enemy: "Goon", is: 18 }),
    // Two keys fill Talk terms, and Big Sal stands from behind his desk (rule 176).
    endTurn("Duck", "Gumshoe"),
    // 72 HP and Hard's 10% more (rule 137), rounded up: 80 (50 since tune-cards, 2026-12-06; 72 on extra loose, the one
    // tuning since 2026-12-08).
    expect({ check: "enemyHp", enemy: "Sal", is: 80 }, { check: "enemyHp", enemy: "Goon", is: 18 }),
  ],
};

/**
 * The way through by fighting (the owner, 2026-12-04: "If you beat them you don't get anything extra but you can pass
 * just by fighting."): the room cleared brings the last wave at once, and clearing it again passes the case for the
 * same rewards as cracking it.
 */
export const passedByFighting: RunExample = {
  kind: "run",
  id: "passed-by-fighting",
  title: "A case passed by fighting",
  teaches: [39, 180, 181],
  setup: inCase("the_ragmans_cart_act1", {
    hp: 60,
    relics: [relicId("brass_knuckles")],
    deck: [card("Bourbon", "bourbon"), card("BJ1", "blackjack", true), card("BJ2", "blackjack", true), card("BJ3", "blackjack", true), card("Duck", "duck")],
    shuffles: [["Bourbon", "BJ1", "BJ2", "BJ3", "Duck"]],
    enemies: { Picker: 1, Debtor: 2, Bull: 3, Thief: 4 },
  }),
  script: [
    expect({ check: "enemies", are: ["Picker", "Debtor"] }),
    play("Bourbon"),
    // Two hits put the Ragpicker down and the third his Debtor: the room is cleared, and the last wave, the yard bull and a
    // thief, comes in at once (rule 180).
    play("BJ1", "Picker"),
    expect({ check: "enemies", are: ["Bull", "Thief"] }),
    play("BJ2", "Bull"),
    // The room cleared with no wave left: the case is passed, its first step unfilled, and pays as if cracked (rule 181).
    play("BJ3", "Thief"),
    expect({ check: "ended", result: "victory", way: "passed" }, { check: "turn", is: 1 }),
  ],
};

/**
 * A cleared room brings the first wave still to come, and an elite's last wave comes back each time its room is cleared:
 * the Peacoat is put down before anybody has got through the payday crowd, so his case is not over with him. Upgraded
 * Blackjacks side by side are all Paired: 7 three times each, each hit with Brass Knuckles' 2 Grit. A hit that is left
 * when its target falls goes on to whoever comes in.
 */
export const eliteWaveAgain: RunExample = {
  kind: "run",
  id: "elite-last-wave-again",
  title: "An elite's last wave comes back",
  teaches: [176, 180, 182],
  setup: inCase("twelve_dollars_and_a_watch", {
    day: 9,
    relics: [relicId("brass_knuckles")],
    deck: [card("Bourbon", "bourbon"), card("BJ1", "blackjack", true), card("BJ2", "blackjack", true), card("BJ3", "blackjack", true), card("Spit", "spit_on_your_hands")],
    shuffles: [
      ["Bourbon", "BJ1", "BJ2", "BJ3", "Spit"],
      ["Bourbon", "BJ1", "BJ2", "BJ3", "Spit"],
    ],
    enemies: { Pickpocket: 1, Peacoat: 2, Goon: 3, Again: 4 },
  }),
  script: [
    play("Bourbon"),
    // The pickpocket down at the second hit: the room is cleared, and the first wave still to come, the Peacoat, comes in at
    // once (rule 180) and takes the third.
    play("BJ1", "Pickpocket"),
    expect({ check: "enemies", are: ["Peacoat"] }),
    play("BJ2", "Peacoat"),
    play("BJ3", "Peacoat"),
    // He falls with the crowd still to get through, so his Defeat step is not open yet and the case goes on: his man, the
    // last wave, comes in at once.
    play("Spit", "Peacoat"),
    expect({ check: "enemies", are: ["Goon"] }, { check: "case", steps: [[0, 3], [0, 4], "open"] }),
    endTurn(),
    play("Bourbon"),
    play("BJ1", "Goon"),
    // Cleared with no wave left to come: an elite case is not passed, and its last wave comes in again (rule 182).
    expect({ check: "enemies", are: ["Again"] }, { check: "screen", is: "encounter" }, { check: "case", steps: [[0, 3], [0, 4], "open"] }),
  ],
};

/** A case ends with its man (rule 194): Big Sal beaten with his ledger unread, and it is over. */
export const hisFall: RunExample = {
  kind: "run",
  id: "his-fall",
  title: "A case ends with its man",
  teaches: [37, 39, 194],
  setup: inCase("big_sals_back_office", {
    day: 9,
    relics: [relicId("brass_knuckles")],
    deck: [card("Bourbon", "bourbon"), card("BJ1", "blackjack", true), card("BJ2", "blackjack", true), card("BJ3", "blackjack", true), card("Spit", "spit_on_your_hands")],
    shuffles: [["Bourbon", "BJ1", "BJ2", "BJ3", "Spit"]],
    enemies: { Goon: 1, Sal: 2 },
  }),
  script: [
    play("Bourbon"),
    // His boy down at the second hit: the room is cleared, and Big Sal comes in at once (rule 180) and takes the third.
    play("BJ1", "Goon"),
    play("BJ2", "Sal"),
    play("BJ3", "Sal"),
    expect({ check: "enemies", are: ["Sal"] }, { check: "case", steps: [[0, 2], [0, 4], "open"] }),
    // He falls: "Talk terms, or put Sal down" fills (rule 37), and as the next beat opens, his Defeat step (rule 35). The ledger
    // is over with him.
    play("Spit", "Sal"),
    expect({ check: "ended", result: "victory" }),
  ],
};

/**
 * Beats (the owner, 2026-12-04: "For each case you have to decide also whether the actions need to be done
 * concurrently or they can be done in parallel."): Big Sal's ledger is open beside Defeat Big Sal, so it fills while Sal
 * still stands, and the symbols it cannot use wait for no later beat.
 */
export const beats: RunExample = {
  kind: "run",
  id: "beats",
  title: "Steps open together",
  teaches: [31, 33, 183],
  setup: inCase("big_sals_back_office", {
    deck: [
      card("TipOff", "tip_off"), card("DuckA", "duck"), card("JabA", "jab"), card("JabB", "jab"), card("Snoop", "snoop"),
      card("CaseFile", "case_file"), card("Gumshoe", "gumshoe"), card("RoughUp", "rough_up"), card("SweetTalk", "sweet_talk"), card("DuckB", "duck"),
    ],
    shuffles: [["TipOff", "DuckA", "JabA", "JabB", "Snoop", "CaseFile", "Gumshoe", "RoughUp", "SweetTalk", "DuckB"]],
    enemies: { Goon: 1, Sal: 2 },
  }),
  script: [
    // Only the talk's beat is open: the ledger takes no symbol yet (rule 31).
    expect({ check: "case", steps: [[0, 2], [0, 4], "open"] }),
    // Lips and key fill the talk, Sal stands, and the lens left over moves on to the ledger as its beat opens (rule 33).
    endTurn("TipOff", "Snoop"),
    after({ check: "case", steps: ["done", [1, 4], "open"] }, { check: "enemies", are: ["Goon", "Sal"] }),
    // Both steps of the next beat are open: the ledger fills while Sal stands and sends his boy home, and the key it cannot take is lost, since the beat is still open (rules 33, 183).
    endTurn("CaseFile", "Gumshoe"),
    after({ check: "case", steps: ["done", "done", "open"] }, { check: "enemies", are: ["Sal"] }),
  ],
};

/**
 * On Hard every wave comes 1 turn earlier, never before turn 2, so the told turn moves and the set turn 2 stays; a wave
 * is in the room on its turn and acts in that turn's enemy turn.
 */
export const hardWaves: RunExample = {
  kind: "run",
  id: "hard-waves",
  title: "Waves on Hard",
  teaches: [134, 177, 178, 179],
  setup: inCase("somebodys_been_in_her_room", {
    difficulty: "hard",
    day: 1,
    deck: [card("DuckA", "duck"), card("DuckB", "duck"), card("Snoop", "snoop"), card("CaseFile", "case_file"), card("Jab", "jab")],
    shuffles: [["DuckA", "DuckB", "Snoop", "CaseFile", "Jab"], ["DuckA", "DuckB", "Snoop", "CaseFile", "Jab"]],
    // The last wave, due on turn 4 or 5 on Regular, is due on 3 or 4 on Hard; its coin falls on 3, tossed as turn 2's intents show (rule 178).
    coins: [{ wave: 1, later: false }],
    enemies: { Picker: 1, Second: 2, LastPicker: 3, YardMan: 4 },
  }),
  script: [
    // Wave 2's turn 2 is as early as a wave can be (rule 134), so it is told on turn 1 as on Regular.
    expect({ check: "turn", is: 1 }, { check: "tell", is: "1 Ragpicker comes in" }),
    endTurn(),
    // It came in at the end of enemy turn 1, and its first intent shows with the others (rule 177).
    expect({ check: "turn", is: 2 }, { check: "enemies", are: ["Picker", "Second"] }, { check: "intent", actor: "Second", is: "Hook 8" }, { check: "tell", is: "1 Ragpicker and 1 Mugger come in" }),
    endTurn(),
    expect({ check: "turn", is: 3 }, { check: "enemies", are: ["Picker", "Second", "LastPicker", "YardMan"] }, { check: "tell", is: null }),
  ],
};

/** At 0 HP the run is lost. */
export const lastHp: RunExample = {
  kind: "run",
  id: "run-lost",
  title: "When your HP reaches 0",
  teaches: [99],
  setup: inCase("ninth_street_shakedown", {
    hp: 3,
    deck: [card("Duck", "duck"), card("Jab", "jab"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe")],
    shuffles: [["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"]],
    enemies: { Mugger: 1, Pickpocket: 2 },
  }),
  script: [expect({ check: "incoming", is: 10 }), endTurn(), expect({ check: "hp", is: 0 }, { check: "screen", is: "lost" })],
};


/** The five exhibits the Ball's examples hold (rule 141's group: seven flags at 1 each, no more than 3 from them). */
const FIVE_EXHIBITS = ["letter_found", "sorkin_tickets", "survey_read", "plates_read", "payroll_figure"].map(flagId);
const ballDeck = { deck: [card("JabA", "jab"), card("JabB", "jab"), card("DuckA", "duck"), card("DuckB", "duck"), card("CaseFile", "case_file")], shuffles: [["JabA", "JabB", "DuckA", "DuckB", "CaseFile"]] };

/**
 * A step's start from flags (Her Mark 4c, R5): Serve the papers asks 5 and starts with 1 for each exhibit you hold, no
 * more than 3 from them, and 1 more with the lapel lamp. Five exhibits and the lamp start it at 4.
 */
export const startFromFlags: RunExample = {
  kind: "run",
  id: "start-from-flags",
  title: "A step that starts with symbols on it",
  teaches: [141],
  setup: inCase("the_civic_improvement_ball", { ...ballDeck, flags: [...FIVE_EXHIBITS, flagId("lapel_lamp")], day: 1, act: 3 }),
  script: [expect({ check: "case", steps: [[4, 5], [0, 3], [0, 2]] })],
};

/** Hard in Acts 2 and 3: the steps ask more, so the same start is 4 of 7, and the steps of 3 and 2 ask 4 and 3 (rule 136). */
export const hardSteps: RunExample = {
  kind: "run",
  id: "hard-steps",
  title: "A case of the last act on Hard",
  teaches: [136],
  setup: inCase("the_civic_improvement_ball", { ...ballDeck, flags: [...FIVE_EXHIBITS, flagId("lapel_lamp")], day: 1, act: 3, difficulty: "hard" }),
  script: [expect({ check: "case", steps: [[4, 7], [0, 4], [0, 3]] })],
};

const WATER = ["CrossRef", "CaseFile", "DuckA", "DuckB", "DuckC"];
const sitTight = [play("DuckA"), play("DuckB"), play("DuckC"), endTurn()];

/**
 * A Rewrite that comes too late: the paymaster's book is read before the water is up to it. Mayor Hale opens the gate
 * every third turn, so the water takes seven; he starts with 100 HP, more than a run gives him, to be standing by then.
 */
export const rewriteTooLate: RunExample = {
  kind: "run",
  id: "rewrite-too-late",
  title: "A Rewrite that comes too late",
  teaches: [45],
  setup: inCase("sluice_gate_nine", {
    act: 2, day: 12, hp: 100,
    deck: [card("CrossRef", "cross_reference"), card("CaseFile", "case_file"), card("DuckA", "duck", true), card("DuckB", "duck", true), card("DuckC", "duck", true)],
    shuffles: Array.from({ length: 7 }, () => WATER),
    enemies: { Hale: 1, DiverA: 2, DiverB: 3 },
  }),
  script: [
    // Lens, book, lens and book fill the paymaster's book at once, and the key goes on the wheel beside it.
    endTurn("CrossRef", "CaseFile"),
    after({ check: "case", steps: [[1, 3], "done", [0, 4], [0, 3], "open"] }, { check: "meter", is: 1 }),
    ...sitTight, ...sitTight, ...sitTight,
    after({ check: "meter", is: 2 }),
    ...sitTight, ...sitTight, ...sitTight,
    // The water is up. It would have made the book ask 6, but the book is read, and stays read.
    after({ check: "meter", is: 3 }, { check: "case", steps: [[1, 3], "done", [0, 4], [0, 3], "open"] }),
  ],
};

export const caseExamples: readonly RunExample[] = [defeatStep, lastHit, onFillAndSwap, castNames, rivalDown, rivalFills, partsInOrder, hitsMoveOn, rags, hardCase, lastHp, passedByFighting, eliteWaveAgain, hisFall, beats, rewriteTooLate, hardWaves, startFromFlags, hardSteps];
