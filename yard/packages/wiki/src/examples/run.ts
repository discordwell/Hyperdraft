// Examples of the run around the cases: days, leads, rewards, the shop,
// Study, Rest and difficulty (bible part 1 sections 2.10 to 2.15). Each
// starts from a stated run; rolls it does not state come from its seed.

import type { BoardLead, RunExample } from "@yard/core";
import { caseId, flagId, leadId, relicId } from "@yard/core";
import { act, after, card, endTurn, expect, inCase, play } from "./dsl.ts";

const L = {
  wine: leadId("a1_1_wine_cellar"),
  cook: leadId("a1_1b_the_cook_wont_go_down"),
  letter: leadId("a1_2_employers_letter"),
  chalk: leadId("a1_3_chalk_on_the_water_tower"),
  homburg: leadId("a1_4_gray_homburg"),
  ninth: leadId("a1_6_ninth_street"),
  tar: leadId("a1_7_tar_street"),
  fireBell: leadId("a1_7b_the_fire_bell"),
  brakeman: leadId("a1_3b_the_brakemans_tab"),
  sorkin: leadId("a1_8_sorkin_writes_everything_down"),
  sal: leadId("a1_9_big_sal"),
  midpoint: leadId("a1_midpoint_the_jungle_under_the_viaduct"),
};
const open = (lead: typeof L.wine, lastDay: number, soured = false): BoardLead => ({ lead, lastDay, soured });

/** A new run: day 1 is the cold open, with the starting gold and deck; Hard adds Hangover. */
export const newRun: RunExample = {
  kind: "run",
  id: "a-new-run",
  title: "A new run on Hard",
  teaches: [107, 128, 130, 135],
  setup: { difficulty: "hard", seed: 1, start: { at: "morning", day: 1 }, coldOpen: caseId("night_court") },
  script: [
    expect(
      { check: "day", is: 1 },
      { check: "playing", case: caseId("night_court") },
      { check: "hp", is: 70 },
      { check: "gold", is: 99 },
      { check: "deck", size: 11 },
      { check: "card", card: "Hangover", inDeck: true },
    ),
  ],
};

/** One thing a day; Rest heals and uses an off-duty action; with no lead and no off-duty action left, you walk the beat. */
export const restAndBeat: RunExample = {
  kind: "run",
  id: "rest-and-walk-the-beat",
  title: "Resting, and walking the beat",
  teaches: [106, 108, 109, 110, 111, 114],
  setup: { difficulty: "regular", seed: 1, start: { at: "board", day: 10 }, hp: 40, board: [], offDutyLeft: 1 },
  script: [
    expect({ check: "day", is: 10 }, { check: "board", leads: [] }, { check: "can", do: { do: "rest" }, is: true }, { check: "can", do: { do: "walkBeat" }, is: false }),
    act({ do: "rest" }),
    expect({ check: "day", is: 11 }, { check: "hp", is: 61 }, { check: "offDuty", is: 0 }, { check: "board", leads: [] }, { check: "can", do: { do: "rest" }, is: false }, { check: "can", do: { do: "walkBeat" }, is: true }),
    act({ do: "walkBeat" }),
    expect({ check: "screen", is: "encounter" }, { check: "playing", case: "street" }, { check: "day", is: 11 }),
  ],
};

/** The starter deck with its first Jab already upgraded. */
const starterJab1Up = [
  card("Jab1", "jab", true), card("Jab2", "jab"), card("Duck1", "duck"), card("Duck2", "duck"), card("RoughUp", "rough_up"),
  card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("ShotofRye", "shot_of_rye"), card("CaseFile", "case_file"), card("Gumshoe", "gumshoe"),
];

/**
 * Study upgrades 2 cards; a card is upgraded only once; and no day off comes the day after another (rule 109, the
 * maintainer's ruling 22, 2026-12-04: "Days off are earned").
 */
export const study: RunExample = {
  kind: "run",
  id: "study",
  title: "Study",
  teaches: [11, 109, 110],
  setup: { difficulty: "regular", seed: 1, start: { at: "board", day: 6 }, deck: starterJab1Up, board: [open(L.midpoint, 11)], offDutyLeft: 2 },
  script: [
    act({ do: "study" }),
    expect({ check: "screen", is: "study" }, { check: "study", left: 2 }, { check: "offDuty", is: 1 }),
    expect({ check: "can", do: { do: "upgrade", card: "Jab1" }, is: false }, { check: "can", do: { do: "upgrade", card: "Jab2" }, is: true }),
    act({ do: "upgrade", card: "Jab2" }),
    act({ do: "upgrade", card: "Duck1" }),
    expect({ check: "day", is: 7 }, { check: "card", card: "Jab2", inDeck: true, upgraded: true }, { check: "card", card: "Duck1", inDeck: true, upgraded: true }),
    expect({ check: "can", do: { do: "study" }, is: false }, { check: "can", do: { do: "rest" }, is: false }),
  ],
};

/** The shop's stock and prices; a removal costs 25 more for each one already bought (one bought before this visit). */
export const fence: RunExample = {
  kind: "run",
  id: "the-fence",
  title: "The shop",
  teaches: [126, 127],
  setup: { difficulty: "regular", seed: 1, start: { at: "board", day: 6 }, gold: 300, board: [open(L.midpoint, 11)], offDutyLeft: 2, removals: 1 },
  script: [
    act({ do: "fence" }),
    expect({ check: "fence", cards: 6, halfPrice: 1, relics: 4, removal: 100 }),
    act({ do: "removeCard", card: "Jab1" }),
    expect({ check: "gold", is: 200 }, { check: "card", card: "Jab1", inDeck: false }, { check: "can", do: { do: "removeCard", card: "Jab2" }, is: false }),
    act({ do: "leaveFence" }),
    expect({ check: "day", is: 7 }),
  ],
};

/** A morning: the act's calendar sets its flag, leads past their last day go cold and do what they showed, then the day's new lead arrives from the leads not yet offered. */
export const morning: RunExample = {
  kind: "run",
  id: "a-morning",
  title: "Leads going cold, and a new lead",
  teaches: [104, 105, 112, 113, 115, 118, 149, 185],
  setup: {
    difficulty: "regular",
    // A seed that deals the Jungle as the act's midpoint, and not the Dance.
    seed: 3,
    start: { at: "morning", day: 5 },
    board: [open(L.ninth, 4), open(L.sal, 4), open(L.tar, 4), open(L.midpoint, 11)],
    unoffered: [L.sorkin],
  },
  script: [
    expect(
      { check: "board", leads: [L.midpoint, L.sal, L.sorkin] },
      // Day 5: word is out (rule 185), set first; then Tar Street goes cold.
      { check: "flags", are: [flagId("word_out"), flagId("fire_unanswered")] },
      // Talk terms' second way, "or put Sal down" (ruling 12), names boot by rule 113, so boot is named by two steps.
      { check: "lead", lead: L.sal, soured: true, lastDay: 6, reward: "$28 to $40, a relic and a card of 3: a power and 2 rares", cold: "vanishes", redPencil: true, hints: ["boot"] },
      // It comes as a Crook's Errand, which pays more gold and no card.
      { check: "lead", lead: L.sorkin, lastDay: 8, reward: "$45 to $60", cold: "vanishes", redPencil: false, hints: ["book"] },
      { check: "lead", lead: L.midpoint, cold: "never goes cold", shows: "Nobody answered the fire on Tar Street." },
    ),
  ],
};

/** Day 2 brings three leads, an elite among them when its rolled day is 2. */
export const dayTwo: RunExample = {
  kind: "run",
  id: "day-two",
  title: "The first board",
  teaches: [114, 121],
  setup: { difficulty: "regular", seed: 6, start: { at: "morning", day: 2 } },
  script: [expect({ check: "day", is: 2 }, { check: "board", leads: [L.sal, L.sorkin, leadId("a1_ring_the_bell")] }, { check: "lead", lead: L.sal, lastDay: 5, redPencil: true, cold: "sours" }, { check: "offDuty", is: 4 })],
};

/** A full board pushes out the lead with the earliest last day, which vanishes; follow-ups do not count. */
export const fullBoard: RunExample = {
  kind: "run",
  id: "a-full-board",
  title: "A full board",
  teaches: [116, 117],
  setup: {
    difficulty: "regular",
    seed: 1,
    start: { at: "morning", day: 6 },
    board: [open(L.sal, 6), open(L.wine, 7), open(L.chalk, 8), open(L.midpoint, 11), open(L.homburg, 9)],
    unoffered: [L.sorkin],
  },
  // Day 6: word is out since day 5 (rule 185); the pushed-out lead sets nothing.
  script: [expect({ check: "board", leads: [L.wine, L.chalk, L.midpoint, L.homburg, L.sorkin] }, { check: "flags", are: [flagId("word_out")] })],
};

/** Closing a case: its follow-up joins open for its full lifespan, a lead to the same case leaves, and a split lead's route closes the other. */
export const followUps: RunExample = {
  kind: "run",
  id: "follow-ups-and-routes",
  title: "Follow-ups, split leads, and a case played once",
  teaches: [96, 117, 119, 122, 123, 124, 147],
  setup: {
    ...inCase("wine_cellar", {
      day: 5,
      deck: [card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop")],
      shuffles: [["CrossRef", "IndexCards", "Jab", "Duck", "Snoop"]],
      enemies: { R1: 1, R2: 2, R3: 3 },
    }),
    board: [open(L.cook, 7), open(L.chalk, 7)],
    unoffered: [L.fireBell],
  },
  script: [
    endTurn("CrossRef", "IndexCards"),
    expect({ check: "ended", result: "victory" }, { check: "screen", is: "reward" }, { check: "offer", cards: 3, rarities: ["uncommon", "common", "common"] }, { check: "pity", is: -3 }),
    act({ do: "skipCard" }),
    expect({ check: "day", is: 6 }, { check: "board", leads: [L.chalk, L.letter, L.fireBell] }, { check: "lead", lead: L.letter, lastDay: 7, hints: ["boot", "key"] }),
    act({ do: "follow", lead: L.letter, route: 1 }),
    expect({ check: "playing", case: caseId("ashworth_study") }),
  ],
};

/** A soured lead's case: its largest symbol step 1 bigger. */
export const souredCase: RunExample = {
  kind: "run",
  id: "a-soured-case",
  title: "A soured case",
  teaches: [148],
  setup: inCase("big_sals_back_office", {
    soured: true,
    deck: [card("Duck", "duck"), card("Jab", "jab"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe")],
    shuffles: [["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"]],
    enemies: { Goon: 1, Goon2: 2 },
  }),
  // The ledger, the largest symbol step, asks 5, not 4.
  script: [expect({ check: "case", steps: [[0, 2], [0, 5], "open"] })],
};

/** Day 11 with the midpoint open: it must be followed. */
export const midpoint: RunExample = {
  kind: "run",
  id: "the-midpoint",
  title: "The midpoint lead on day 11",
  teaches: [120],
  setup: { difficulty: "regular", seed: 3, start: { at: "board", day: 11 }, board: [open(L.chalk, 11), open(L.midpoint, 11)], offDutyLeft: 2 },
  script: [
    expect(
      { check: "lead", lead: L.midpoint, cold: "never goes cold" },
      { check: "can", do: { do: "follow", lead: L.midpoint }, is: true },
      { check: "can", do: { do: "follow", lead: L.chalk }, is: false },
      { check: "can", do: { do: "rest" }, is: false },
    ),
  ],
};

/** On Hard: three elite leads, leads open a day less, and the first elite never goes cold and must be followed by day 10. */
export const hardLeads: RunExample = {
  kind: "run",
  id: "hard-leads",
  title: "Leads on Hard",
  teaches: [131, 132],
  setup: { difficulty: "hard", seed: 19, start: { at: "morning", day: 3 }, board: [open(L.sal, 10), open(L.wine, 4)], unoffered: [L.sorkin] },
  script: [
    expect({ check: "board", leads: [L.sal, L.wine, L.sorkin] }, { check: "lead", lead: L.sorkin, lastDay: 5 }, { check: "lead", lead: L.sal, cold: "never goes cold", lastDay: 10 }),
    act({ do: "rest" }),
    expect({ check: "day", is: 4 }),
  ],
};

/** Drunk and Block are cleared and Exhausted cards and Habits return when an encounter ends. */
export const betweenCases: RunExample = {
  kind: "run",
  id: "between-cases",
  title: "From one case to the next",
  teaches: [83, 97, 133],
  setup: {
    ...inCase("wine_cellar", {
      difficulty: "hard",
      hp: 50,
      day: 5,
      deck: [
        card("Bourbon", "bourbon"), card("Filing", "filing_system"), card("Deduce", "deduce"), card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"),
        card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe"),
      ],
      shuffles: [["Bourbon", "Filing", "Deduce", "CrossRef", "IndexCards", "Jab", "Duck", "Snoop", "SweetTalk", "Gumshoe"]],
      enemies: { R1: 1, R2: 2, R3: 3 },
    }),
    board: [open(L.chalk, 8)],
  },
  script: [
    play("Bourbon"),
    play("Filing"),
    play("Deduce"),
    expect({ check: "drunk", is: 1 }, { check: "pile", pile: "habits", is: ["Filing"] }),
    endTurn("CrossRef", "IndexCards"),
    expect({ check: "ended", result: "victory" }, { check: "hp", is: 53 }, { check: "deck", size: 10 }),
    act({ do: "skipCard" }),
    act({ do: "follow", lead: L.chalk }),
    expect({ check: "playing", case: caseId("chalk_on_the_water_tower") }, { check: "drunk", is: 0 }, { check: "block", is: 0 }),
  ],
};


/**
 * The boss case: closing it heals more and offers boss relics and rares; once they are taken the next act begins on its
 * board (rule 107). The Ragman's Loft as encounter v2 6.5 stages it: Read out their debts first, then the cage, then the book on his wrist
 * beside the Ragman, and the case ends with him.
 */
export const boss: RunExample = {
  kind: "run",
  id: "the-boss",
  title: "The boss case, and the end of the act",
  teaches: [101, 102, 146, 186],
  setup: inCase("the_ledger_cage", {
    day: 12,
    hp: 30,
    relics: [relicId("brass_knuckles")],
    deck: [
      card("LeadWithYourChin", "lead_with_your_chin"), card("BJ1", "blackjack"), card("BJ2", "blackjack"), card("IndexCards", "index_cards"), card("CrossRef", "cross_reference"),
      card("CrossRef2", "cross_reference"), card("BJ3", "blackjack"), card("BJ4", "blackjack"), card("BJ5", "blackjack"), card("IndexCards2", "index_cards"),
    ],
    shuffles: [
      ["LeadWithYourChin", "BJ1", "BJ2", "IndexCards", "CrossRef", "CrossRef2", "BJ3", "BJ4", "BJ5", "IndexCards2"],
      // Lead With Your Chin is not Exhausted, so it is shuffled in too, last.
      ["BJ1", "BJ2", "IndexCards", "CrossRef", "BJ3", "CrossRef2", "BJ4", "BJ5", "IndexCards2", "LeadWithYourChin"],
    ],
    enemies: { Debtor: 1, Ragman: 2, PickerA: 3, PickerB: 4 },
  }),
  script: [
    // Rule 146: a Debtor shows no name of its own (the words build took the Debtors' names off, BUILD-WORDS W7, 2026-12-09).
    expect({ check: "cast", enemy: "Debtor", is: null }, { check: "enemyHp", enemy: "Ragman", is: 240 }, { check: "paired", are: ["LeadWithYourChin", "BJ1", "BJ2", "IndexCards", "CrossRef"] }),
    play("LeadWithYourChin"),
    play("BJ1", "Ragman"),
    play("BJ2", "Ragman"),
    expect({ check: "enemyHp", enemy: "Ragman", is: 180 }),
    // A Hunch of all five: the debts are read (the Debtor walks out), the cage opens, and Dot's page takes the rest.
    endTurn("IndexCards", "CrossRef"),
    after({ check: "case", steps: ["done", "done", [3, 5], "open"] }),
    // The debts read, he calls nobody any more: he stands alone.
    expect({ check: "enemies", are: ["Ragman"] }),
    play("BJ3", "Ragman"),
    play("BJ4", "Ragman"),
    play("BJ5", "Ragman"),
    expect({ check: "enemyHp", enemy: "Ragman", is: 90 }),
    // The book is off his wrist: he does nothing this turn, and he is Exposed.
    endTurn("CrossRef2"),
    after({ check: "case", steps: ["done", "done", "done", "open"] }),
    play("BJ1", "Ragman"),
    // Exposed, he falls to the second Blackjack: his step fills, the last one, and the case closes. HP heals 5 (rule 96);
    // then the boss relic and the rare card (rule 101); then, between the acts, all of what is missing (rule 186; 2026-12-06,
    // BRIEF 5.14: a full heal between acts), and Act 2's day 1, on its board (rule 107: no fight forced after a boss).
    play("BJ2", "Ragman"),
    expect({ check: "ended", result: "victory" }, { check: "hp", is: 35 }, { check: "relicOffer", relics: 3, rarity: "boss" }),
    act({ do: "takeRelic", at: 0 }),
    expect({ check: "relics", count: 2 }, { check: "offer", cards: 3, rarity: "rare" }, { check: "hp", is: 35 }),
    act({ do: "takeCard", at: 0, label: "Rare" }),
    expect({ check: "hp", is: 70 }, { check: "day", is: 1 }, { check: "screen", is: "board" }, { check: "card", card: "Rare", inDeck: true }),
  ],
};

/**
 * The loft charges interest (teeth, 2026-12-06; the owner, BRIEF 5.10: a fight that can be outlasted for ever is the
 * conservative play winning). The Ragman hides behind his Debtors for one round, then fights whether or not the debts are
 * read; the loft's Scene counts down three turns by name (rule 49), then gives him 2 Grit, then 3, then 4.
 */
export const loftInterest: RunExample = {
  kind: "run",
  id: "the-loft-charges-interest",
  title: "The Ragman's loft charges interest",
  teaches: [48, 49],
  setup: inCase("the_ledger_cage", {
    day: 12,
    deck: [card("D1", "duck"), card("D2", "duck"), card("D3", "duck"), card("D4", "duck"), card("D5", "duck")],
    shuffles: Array.from({ length: 8 }, () => ["D1", "D2", "D3", "D4", "D5"]),
    enemies: { Debtor: 1, Ragman: 2, Debtor2: 3 },
  }),
  script: [
    expect({ check: "intent", actor: "scene", is: "Interest due in 3" }, { check: "intent", actor: "Ragman", is: "Call a Debtor: 1 Debtor arrives" }),
    ...[2, 3].flatMap((t) => [play("D1"), play("D2"), play("D3"), endTurn(), expect({ check: "turn", is: t }, { check: "intent", actor: "scene", is: `Interest due in ${4 - t}` })]),
    play("D1"), play("D2"), play("D3"), endTurn(),
    expect({ check: "turn", is: 4 }, { check: "intent", actor: "Ragman", is: "Call Another Debtor: gains 2 Grit" }, { check: "intent", actor: "scene", is: "Interest: the Ragman gains 2 Grit" }),
    // His first round is done: from his fifth action he fights, the debts unread.
    play("D1"), play("D2"), play("D3"), endTurn(),
    expect({ check: "turn", is: 5 }, { check: "status", unit: "Ragman", status: "grit", is: 4 }, { check: "intent", actor: "Ragman", is: "Hooked Pole 17" }, { check: "intent", actor: "scene", is: "Interest: the Ragman gains 3 Grit" }),
    play("D1"), play("D2"), play("D3"), endTurn(),
    expect({ check: "turn", is: 6 }, { check: "status", unit: "Ragman", status: "grit", is: 7 }, { check: "intent", actor: "Ragman", is: "Hooked Pole 20" }),
  ],
};

/** Without a profile, a roll on the run's seed picks Act 1's cold open. */
export const coldOpenRoll: RunExample = {
  kind: "run",
  id: "cold-open-by-seed",
  title: "The cold open, rolled",
  teaches: [161],
  setup: { difficulty: "regular", seed: 1, start: { at: "morning", day: 1 } },
  script: [expect({ check: "day", is: 1 }, { check: "playing", case: caseId("box_forty_one") })],
};

/** With a profile, the first cold open you have not seen. */
export const coldOpenProfile: RunExample = {
  kind: "run",
  id: "cold-open-by-profile",
  title: "The cold open your profile picks",
  teaches: [150],
  setup: { difficulty: "regular", seed: 1, start: { at: "morning", day: 1 }, profile: { runsPlayed: 1, coldOpensSeen: [caseId("somebodys_been_in_her_room")] } },
  script: [expect({ check: "playing", case: caseId("night_court") })],
};

/**
 * The last boss's day with a thin kit (Her Mark 4c, R4): only the book, so two pieces come in as the boss case starts,
 * the missing kinds whose symbols the starting deck holds most. It holds 3 boots, 3 lenses, 3 keys and 2 lips: the bell
 * and the candle, by rule 1's order on the tie. The boss is then the house for the bell and the candle. The act has three
 * last cases, and this seed deals the house, the one that tops a kit up.
 */
export const kitTopUp: RunExample = {
  kind: "run",
  id: "kit-top-up",
  title: "The last boss tops up a thin kit",
  teaches: [192, 193],
  setup: { difficulty: "regular", seed: 5, act: 3, start: { at: "morning", day: 12 }, kit: [{ kind: "book", name: "The Trust's books", picture: "piece/page_one" }] },
  script: [
    expect({ check: "kit", pieces: ["The Trust's books", "The gate bell", "A hall candle"] }, { check: "playing", case: caseId("the_ashworth_house_bell_candle") }),
  ],
};

/** The last card played before a case closes lies in the next hand, for nothing, beside the five drawn (rule 198). */
const cellar = inCase("wine_cellar", {
  day: 5,
  deck: [
    card("Bourbon", "bourbon"), card("Haymaker", "haymaker"), card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"), card("Duck", "duck"),
    card("JabA", "jab"), card("JabB", "jab"), card("JabC", "jab"), card("JabD", "jab"), card("JabE", "jab"),
  ],
  shuffles: [["Bourbon", "Haymaker", "CrossRef", "IndexCards", "Duck", "JabA", "JabB", "JabC", "JabD", "JabE"]],
  enemies: { R1: 1, R2: 2, R3: 3, Goon: 4 },
});
export const comesAlong: RunExample = {
  kind: "run",
  id: "the-last-card-comes-along",
  title: "The last card comes along",
  teaches: [95, 198],
  setup: {
    ...cellar,
    encounters: [
      ...cellar.encounters!,
      { case: caseId("chalk_on_the_water_tower"), day: null, shuffles: [["JabA", "JabB", "JabC", "JabD", "JabE", "Duck", "Bourbon", "CrossRef", "IndexCards", "Haymaker"]], picks: [], coins: [], enemies: { Mugger: 1 } },
    ],
    board: [open(L.chalk, 8)],
  },
  script: [
    play("Bourbon"),
    play("Haymaker", "Goon"),
    endTurn("CrossRef", "IndexCards"),
    expect({ check: "ended", result: "victory" }),
    act({ do: "skipCard" }),
    act({ do: "follow", lead: L.chalk }),
    expect({ check: "hand", is: ["Haymaker", "JabA", "JabB", "JabC", "JabD", "JabE"] }, { check: "energy", is: 3 }),
    play("Haymaker", "Mugger"),
    expect({ check: "energy", is: 3 }),
  ],
};

export const runExamples: readonly RunExample[] = [kitTopUp, boss, loftInterest, coldOpenRoll, coldOpenProfile, newRun, restAndBeat, study, fence, morning, dayTwo, fullBoard, followUps, souredCase, midpoint, hardLeads, betweenCases, comesAlong];
