// Examples of the case track, enemies, the Scene, rivals and damage (bible
// part 1 sections 2.4, 2.5, 2.6, 2.15). Each starts inside a case with every
// shuffle and random pick stated.

import type { RunExample } from "@yard/core";
import { actionId, flagId } from "@yard/core";
import { act, after, card, endTurn, endTurnOptionalFirst, expect, inCase, play } from "./dsl.ts";

const punch = actionId("punch");

/** A Defeat step fills the moment it is current with no enemy it names on the board; a defeated enemy gives nothing. */
export const defeatStep: RunExample = {
  kind: "run",
  id: "defeat-step",
  title: "A Defeat step, and what a defeat pays",
  teaches: [35, 58, 59],
  setup: inCase("the_ragmans_cart_act1", {
    deck: [card("Haymaker", "haymaker"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck"), card("Jab", "jab")],
    shuffles: [["Haymaker", "CaseFile", "Snoop", "Duck", "Jab"]],
    enemies: { Ragpicker: 1, YardBull: 2 },
  }),
  script: [
    expect({ check: "case", steps: [[0, 2], "open"] }),
    play("Haymaker", "Ragpicker"),
    expect({ check: "enemies", are: ["YardBull"] }, { check: "gold", is: 99 }, { check: "case", steps: [[0, 2], "open"] }),
    endTurn("CaseFile", "Snoop"),
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 1 }, { check: "gold", is: 114 }),
  ],
};

/** The hit that defeats the last enemy fills the Defeat step and closes the case at once; the rest of the card does nothing. */
export const lastHit: RunExample = {
  kind: "run",
  id: "the-last-hit",
  title: "The hit that closes a case",
  teaches: [67, 69],
  setup: inCase("rats_in_the_coal_cellar_act1", {
    deck: [
      card("JabA", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("CaseFile", "case_file"),
      card("KnuckleUp", "knuckle_up"), card("Dragnet", "dragnet"), card("Gumshoe", "gumshoe"), card("RoughUp", "rough_up"), card("JabB", "jab"),
    ],
    shuffles: [["JabA", "Duck", "Snoop", "SweetTalk", "CaseFile", "KnuckleUp", "Dragnet", "Gumshoe", "RoughUp", "JabB"]],
    enemies: { R1: 1, R2: 2, R3: 3, R4: 4 },
  }),
  script: [
    endTurn("JabA", "Duck"),
    after({ check: "case", steps: ["done", [0, 3]] }, { check: "enemies", are: ["R1", "R2", "R3", "R4"] }),
    play("KnuckleUp"),
    play("Dragnet"),
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 2 }),
  ],
};

/** A Survive step counts each enemy turn it is current for. */
export const survive: RunExample = {
  kind: "run",
  id: "survive-step",
  title: "Surviving enemy turns",
  teaches: [36],
  setup: inCase("two_drunks_swinging_act1", {
    deck: [card("SweetTalk", "sweet_talk"), card("Duck", "duck"), card("Jab", "jab"), card("Snoop", "snoop"), card("Gumshoe", "gumshoe")],
    shuffles: [
      ["SweetTalk", "Duck", "Jab", "Snoop", "Gumshoe"],
      ["SweetTalk", "Duck", "Jab", "Snoop", "Gumshoe"],
    ],
    enemies: { M1: 1, M2: 2 },
  }),
  script: [
    endTurn("SweetTalk", "Duck"),
    after({ check: "case", steps: ["done", "open"] }, { check: "survived", step: 2, is: 1 }),
    endTurn(),
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 2 }),
  ],
};

/** A step's on-fill effect happens before the turn's other symbols move on; a filled step can swap the Scene's action at once; fleeing is defeat; an optional step's flag. */
export const onFillAndSwap: RunExample = {
  kind: "run",
  id: "on-fill-and-swap",
  title: "On-fill effects and a Scene that changes its mind",
  teaches: [43, 103, 104, 138, 139],
  setup: inCase("the_jungle_under_the_viaduct", {
    deck: [card("SweetTalk", "sweet_talk"), card("Shot", "shot_of_rye"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck")],
    shuffles: [
      ["SweetTalk", "Shot", "CaseFile", "Snoop", "Duck"],
      ["CaseFile", "Snoop", "SweetTalk", "Shot", "Duck"],
    ],
    enemies: { Buzzard: 1 },
  }),
  script: [
    expect({ check: "enemies", are: ["Buzzard"] }, { check: "intent", actor: "scene", is: "1 Jungle Buzzard arrives" }),
    endTurn("SweetTalk", "Shot"),
    after({ check: "case", steps: ["done", [0, 2], "open"] }, { check: "enemies", are: [] }, { check: "hp", is: 70 }),
    endTurnOptionalFirst("CaseFile", "Snoop"),
    expect({ check: "ended", result: "victory" }, { check: "turn", is: 2 }, { check: "flags", are: [flagId("tuesday_taught")] }),
    act({ do: "skipCard" }),
    expect({ check: "day", is: 4 }, { check: "flags", are: [flagId("tuesday_taught")] }),
  ],
};

/** A character's name over an enemy; an enemy that arrives later shows none. */
export const castNames: RunExample = {
  kind: "run",
  id: "cast-names",
  title: "An enemy shown under a character's name",
  teaches: [146],
  setup: inCase("closing_time_at_the_anchor", {
    deck: [card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("CaseFile", "case_file"), card("Gumshoe", "gumshoe")],
    shuffles: [["Duck", "Snoop", "SweetTalk", "CaseFile", "Gumshoe"]],
    picks: [
      { actor: "Haller", turn: 1, action: punch },
      { actor: "Haller", turn: 2, action: punch },
      { actor: "Haller", turn: 3, action: punch },
      { actor: "Haller", turn: 4, action: punch },
      { actor: "G2", turn: 4, action: punch },
      { actor: "G3", turn: 4, action: punch },
    ],
    enemies: { Haller: 1, G2: 2, G3: 3 },
  }),
  script: [
    expect({ check: "cast", enemy: "Haller", is: "Fritz Haller" }),
    endTurn(),
    endTurn(),
    expect({ check: "turn", is: 3 }, { check: "intent", actor: "scene", is: "2 Goons arrive" }),
    endTurn(),
    after({ check: "enemies", are: ["Haller", "G2", "G3"] }),
    expect({ check: "turn", is: 4 }, { check: "cast", enemy: "Haller", is: "Fritz Haller" }, { check: "cast", enemy: "G2", is: null }, { check: "cast", enemy: "G3", is: null }),
  ],
};

/** A defeated rival stops advancing its meter; a Rewrite aimed at a filled step does nothing. */
export const rivalDown: RunExample = {
  kind: "run",
  id: "rival-defeated",
  title: "A rival defeated, and a Rewrite too late",
  teaches: [45, 62],
  setup: inCase("ashworth_study", {
    deck: [card("Haymaker", "haymaker"), card("Jab", "jab"), card("CrossRef", "cross_reference"), card("CaseFile", "case_file"), card("Duck", "duck")],
    shuffles: [
      ["Haymaker", "Jab", "CrossRef", "CaseFile", "Duck"],
      ["Haymaker", "Jab", "CrossRef", "CaseFile", "Duck"],
    ],
    picks: [
      { actor: "Goon", turn: 1, action: punch },
      { actor: "Goon", turn: 2, action: punch },
      { actor: "Goon", turn: 3, action: punch },
    ],
    enemies: { Butler: 1, Goon: 2 },
  }),
  script: [
    play("Haymaker", "Butler"),
    play("Jab", "Butler"),
    expect({ check: "enemies", are: ["Goon"] }),
    endTurn("CrossRef", "CaseFile"),
    after({ check: "meter", is: 0 }, { check: "case", steps: ["done", "done", [0, 2]] }),
    // Rule 155: a Rewrite of a filled step does nothing (rule 45), so the Scene shows no intent.
    expect({ check: "turn", is: 2 }, { check: "intent", actor: "scene", is: "none" }),
    endTurn(),
    after({ check: "meter", is: 0 }, { check: "case", steps: ["done", "done", [0, 2]] }),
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
    shuffles: [
      ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"],
      ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"],
      ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"],
      ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"],
    ],
    picks: [1, 2, 3, 4, 5].map((turn) => ({ actor: "Goon", turn, action: punch })),
    enemies: { Butler: 1, Goon: 2 },
  }),
  script: [
    endTurn(),
    endTurn(),
    endTurn(),
    after({ check: "meter", is: 3 }, { check: "case", steps: [[0, 1], [0, 3], [0, 2]] }),
    endTurn(),
    after({ check: "meter", is: 4 }, { check: "case", steps: [[0, 1], [0, 3], [0, 3]] }),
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
    expect({ check: "enemies", are: ["Mugger"] }, { check: "enemyHp", enemy: "Mugger", is: 18 }),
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
    enemies: { Ragpicker: 1, YardBull: 2 },
  }),
  script: [
    endTurn(),
    expect({ check: "turn", is: 2 }, { check: "intent", actor: "Ragpicker", is: "Rags: adds a Bruise to your discard pile" }),
    endTurn(),
    after({ check: "pile", pile: "discard", is: ["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe", "Bruise"] }),
    expect({ check: "deck", size: 6 }),
  ],
};

/** On Hard, Heat comes a turn earlier and elites have 10% more HP, rounded up; a minion beside them does not. */
export const hardCase: RunExample = {
  kind: "run",
  id: "hard-elite",
  title: "An elite case on Hard",
  teaches: [50, 134, 137],
  setup: inCase("big_sals_back_office", {
    difficulty: "hard",
    deck: [card("Duck", "duck"), card("Jab", "jab"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe")],
    shuffles: [["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"]],
    picks: [{ actor: "Goon", turn: 1, action: punch }],
    enemies: { Sal: 1, Goon: 2 },
  }),
  script: [expect({ check: "heatTurn", is: 6 }, { check: "enemyHp", enemy: "Sal", is: 62 }, { check: "enemyHp", enemy: "Goon", is: 14 })],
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
  script: [expect({ check: "incoming", is: 4 }), endTurn(), expect({ check: "hp", is: 0 }, { check: "screen", is: "lost" })],
};


/** With no enemy on the board, the Heat turn brings Stalling: 1 HP, then 2, and so on, which Block does not stop; the screen shows it, and incoming counts it. */
export const stalling: RunExample = {
  kind: "run",
  id: "stalling",
  title: "Stalling with no enemy on the board",
  teaches: [50, 153, 154],
  setup: inCase("smoke_over_tar_street", {
    deck: [card("Duck", "duck"), card("Jab", "jab"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe")],
    shuffles: [["Duck", "Jab", "Snoop", "SweetTalk", "Gumshoe"]],
  }),
  script: [
    expect({ check: "heatTurn", is: 5 }, { check: "stalling", is: 0 }),
    endTurn(),
    endTurn(),
    endTurn(),
    endTurn(),
    expect({ check: "turn", is: 5 }, { check: "hp", is: 50 }, { check: "intent", actor: "scene", is: "Fire: 10 damage to you" }, { check: "stalling", is: 1 }, { check: "incoming", is: 11 }),
    play("Duck"),
    expect({ check: "incoming", is: 11, afterBlock: 6 }),
    endTurn(),
    after({ check: "hp", is: 44 }),
    expect({ check: "turn", is: 6 }, { check: "stalling", is: 2 }),
  ],
};

/** From the 12th Heat turn on, Stalling is paid every enemy turn, enemy or not. */
export const longFight: RunExample = {
  kind: "run",
  id: "stalling-in-a-long-fight",
  title: "Stalling in a fight that runs too long",
  teaches: [159],
  setup: inCase("ashworth_study", {
    deck: [card("Haymaker", "haymaker"), card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("Gumshoe", "gumshoe")],
    shuffles: [["Haymaker", "Duck", "Snoop", "SweetTalk", "Gumshoe"]],
    picks: [{ actor: "Goon", turn: 1, action: punch }],
    enemies: { Butler: 1, Goon: 2 },
  }),
  script: [
    play("Haymaker", "Goon"),
    expect({ check: "enemies", are: ["Butler"] }),
    ...Array.from({ length: 14 }, () => endTurn()),
    expect({ check: "turn", is: 15 }, { check: "enemies", are: ["Butler"] }, { check: "stalling", is: 0 }, { check: "hp", is: 70 }),
    endTurn(),
    expect({ check: "turn", is: 16 }, { check: "stalling", is: 12 }),
    endTurn(),
    after({ check: "hp", is: 58 }),
  ],
};

export const caseExamples: readonly RunExample[] = [stalling, longFight, defeatStep, lastHit, survive, onFillAndSwap, castNames, rivalDown, rivalFills, partsInOrder, rags, hardCase, lastHp];
