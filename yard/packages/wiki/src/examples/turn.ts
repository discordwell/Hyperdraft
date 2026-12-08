// Examples of cards, the turn, drawing, scrying and pairs (bible part 1
// sections 2.1, 2.2, 2.7, 2.8, 2.9). Each starts inside a case with every
// shuffle stated.

import type { RunExample } from "@yard/core";
import { relicId } from "@yard/core";
import { act, after, card, endTurn, expect, inCase, play, scry } from "./dsl.ts";

const NINTH = "ninth_street_shakedown";
const ninthFoes = { Mugger: 1, Pickpocket: 2 };

/** A Habit stays in play and works every turn; a card you cannot pay for cannot be played; turn numbers. */
export const habitAndEnergy: RunExample = {
  kind: "run",
  id: "habit-and-energy",
  title: "A Habit in play, energy, and turn numbers",
  teaches: [5, 12, 15],
  setup: inCase(NINTH, {
    deck: [card("Filing", "filing_system"), card("Duck", "duck"), card("RoughUp", "rough_up"), card("Jab", "jab"), card("SweetTalk", "sweet_talk")],
    shuffles: [
      ["Filing", "Duck", "RoughUp", "Jab", "SweetTalk"],
      ["Duck", "RoughUp", "Jab", "SweetTalk"],
    ],
    enemies: ninthFoes,
  }),
  script: [
    expect({ check: "turn", is: 1 }, { check: "energy", is: 3 }),
    play("Filing"),
    play("Duck"),
    expect({ check: "pile", pile: "habits", is: ["Filing"] }, { check: "energy", is: 1 }, { check: "canPlay", card: "RoughUp", is: false }, { check: "canPlay", card: "Jab", is: true }),
    endTurn("Jab", "SweetTalk"),
    after({ check: "turn", is: 1 }),
    expect({ check: "turn", is: 2 }, { check: "pile", pile: "habits", is: ["Filing"] }, { check: "hand", is: ["Duck", "RoughUp", "Jab", "SweetTalk"] }),
    endTurn("Jab", "SweetTalk"),
    after({ check: "hp", is: 69 }, { check: "block", is: 0 }),
  ],
};

/** Junk cannot be played or spent; a card that targets an enemy needs one on the board. */
export const junkAndTargets: RunExample = {
  kind: "run",
  id: "junk-and-targets",
  title: "Junk, and cards that need a target",
  teaches: [9, 71],
  setup: inCase("smoke_over_tar_street", {
    difficulty: "hard",
    deck: [card("Hangover", "hangover"), card("Jab", "jab"), card("Snoop", "snoop"), card("Duck", "duck"), card("CaseFile", "case_file")],
    shuffles: [["Hangover", "Jab", "Snoop", "Duck", "CaseFile"]],
  }),
  script: [
    expect(
      { check: "enemies", are: [] },
      { check: "canPlay", card: "Hangover", is: false },
      { check: "canSpend", card: "Hangover", is: false },
      { check: "canPlay", card: "Jab", is: false },
      { check: "canSpend", card: "Jab", is: true },
      { check: "canPlay", card: "Snoop", is: true },
    ),
  ],
};

/** A draw into a full hand stops: the card stays on top of the draw pile. */
export const fullHand: RunExample = {
  kind: "run",
  id: "full-hand",
  title: "Drawing into a full hand",
  teaches: [18],
  setup: inCase(NINTH, {
    deck: [
      card("AbsintheA", "absinthe"), card("AbsintheB", "absinthe"), card("CaseFileA", "case_file"), card("CaseFileB", "case_file"), card("Duck", "duck"),
      card("J1", "jab"), card("J2", "jab"), card("J3", "jab"), card("J4", "jab"), card("J5", "jab"),
      card("J6", "jab"), card("J7", "jab"), card("J8", "jab"), card("J9", "jab"), card("J10", "jab"),
    ],
    shuffles: [["AbsintheA", "AbsintheB", "CaseFileA", "CaseFileB", "Duck", "J1", "J2", "J3", "J4", "J5", "J6", "J7", "J8", "J9", "J10"]],
    enemies: ninthFoes,
  }),
  script: [
    play("AbsintheA"),
    play("AbsintheB"),
    play("CaseFileA"),
    expect({ check: "hand", is: ["CaseFileB", "Duck", "J1", "J2", "J3", "J4", "J5", "J6", "J7", "J8"] }),
    play("CaseFileB"),
    expect({ check: "hand", is: ["Duck", "J1", "J2", "J3", "J4", "J5", "J6", "J7", "J8", "J9"] }, { check: "pile", pile: "draw", is: ["J10"] }),
  ],
};

/**
 * A played card reaches the discard pile only when its text is done, so a draw it makes can find both piles empty; a
 * scry that runs out of unseen cards shuffles the discard pile in and reveals on, though not the card being played.
 */
export const emptyPiles: RunExample = {
  kind: "run",
  id: "empty-piles",
  title: "Drawing and scrying with empty piles",
  teaches: [16, 20, 90],
  setup: inCase(NINTH, {
    deck: [card("CaseFile", "case_file"), card("Canvass", "canvass"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("Gumshoe", "gumshoe")],
    shuffles: [["CaseFile", "Canvass", "Jab", "Duck", "Snoop", "Gumshoe"], ["CaseFile"]],
    enemies: ninthFoes,
  }),
  script: [
    expect({ check: "pile", pile: "draw", is: ["Gumshoe"] }),
    play("CaseFile"),
    expect({ check: "hand", is: ["Canvass", "Jab", "Duck", "Snoop", "Gumshoe"] }, { check: "pile", pile: "draw", is: [] }, { check: "pile", pile: "discard", is: ["CaseFile"] }),
    // Scry 4 finds no unseen card: the discard pile is shuffled in, and the scry reveals the one card it holds.
    play("Canvass"),
    expect({ check: "scry", window: [], revealed: ["CaseFile"], shuffledAt: 0 }, { check: "pile", pile: "discard", is: [] }),
    scry("CaseFile"),
    expect({ check: "pile", pile: "draw", is: ["CaseFile"] }, { check: "pile", pile: "window", is: ["CaseFile"] }, { check: "pile", pile: "discard", is: ["Canvass"] }),
  ],
};

/** A raised spend limit lasts the turn. */
export const greasePalm: RunExample = {
  kind: "run",
  id: "spend-limit-this-turn",
  title: "A spend limit raised for one turn",
  teaches: [24],
  setup: inCase(NINTH, {
    deck: [card("Grease", "grease_palm"), card("JabA", "jab"), card("SweetTalk", "sweet_talk"), card("JabB", "jab"), card("Duck", "duck"), card("Snoop", "snoop")],
    shuffles: [
      ["Grease", "JabA", "SweetTalk", "JabB", "Duck", "Snoop"],
      ["Grease", "JabA", "SweetTalk", "JabB", "Duck", "Snoop"],
    ],
    enemies: ninthFoes,
  }),
  script: [
    expect({ check: "spendLimit", is: 2 }),
    play("Grease"),
    expect({ check: "spendLimit", is: 3 }),
    endTurn("JabA", "SweetTalk", "JabB"),
    after({ check: "case", steps: ["done", [1, 5]] }),
    expect({ check: "turn", is: 2 }, { check: "spendLimit", is: 2 }),
  ],
};

/** Fill puts wilds on the case at once; a book made wild by Little Black Book is placed as a wild. */
export const fillAndWildBooks: RunExample = {
  kind: "run",
  id: "fill-and-wild-books",
  title: "Fill, and symbols an effect makes wild",
  teaches: [38, 151],
  setup: inCase(NINTH, {
    relics: [relicId("little_black_book")],
    deck: [card("Deduce", "deduce"), card("CaseFile", "case_file"), card("Snoop", "snoop"), card("Duck", "duck"), card("Gumshoe", "gumshoe")],
    shuffles: [["Deduce", "CaseFile", "Snoop", "Duck", "Gumshoe"]],
    enemies: ninthFoes,
  }),
  script: [
    play("Deduce"),
    expect({ check: "case", steps: [[1, 2], [0, 5]] }, { check: "pile", pile: "exhausted", is: ["Deduce"] }),
    // Case File's lens finishes What they took; its book, made wild, goes on Run them off, which takes no book.
    endTurn("CaseFile", "Snoop"),
    after({ check: "case", steps: ["done", [1, 5]] }),
  ],
};

/** Each drawn card's effects finish before the next is drawn; a card that becomes Paired as you draw it is the drawn card only; a wild pairs with anything, a card with no symbols with nothing. */
export const matchbook: RunExample = {
  kind: "run",
  id: "matchbook-draws",
  title: "Pairs as you draw, wilds, and Matchbook",
  teaches: [92, 152, 157],
  setup: inCase(NINTH, {
    difficulty: "hard",
    relics: [relicId("matchbook")],
    deck: [card("Jab", "jab"), card("Hangover", "hangover"), card("Duck", "duck"), card("Peephole", "peephole"), card("Gumshoe", "gumshoe")],
    shuffles: [["Jab", "Hangover", "Duck", "Peephole", "Gumshoe"]],
    enemies: ninthFoes,
  }),
  script: [expect({ check: "hand", is: ["Jab", "Hangover", "Duck", "Peephole", "Gumshoe"] }, { check: "paired", are: ["Duck", "Peephole", "Gumshoe"] }, { check: "block", is: 4 })],
};

/** "Paired:" text works only while the card is Paired. */
export const pairedText: RunExample = {
  kind: "run",
  id: "paired-text",
  title: "Text that works only while Paired",
  teaches: [94],
  setup: inCase(NINTH, {
    deck: [card("Duck", "duck"), card("InsideA", "inside_man"), card("Jab", "jab"), card("InsideB", "inside_man"), card("SweetTalk", "sweet_talk")],
    shuffles: [["Duck", "InsideA", "Jab", "InsideB", "SweetTalk"]],
    enemies: ninthFoes,
  }),
  script: [
    expect({ check: "paired", are: ["Duck", "InsideA"] }),
    play("InsideA"),
    expect({ check: "energy", is: 3 }, { check: "block", is: 6 }),
    play("InsideB"),
    expect({ check: "energy", is: 2 }, { check: "block", is: 12 }),
  ],
};

/**
 * Scries stack: a second scry shows the window the first one kept with its own new cards, and may reorder or discard
 * any of them (2026-12-06, BRIEF 5.12); a card put on top of the draw pile joins the front of the window.
 */
export const stackTheDeck: RunExample = {
  kind: "run",
  id: "scry-stacks",
  title: "Scries that stack, and a card put back on top",
  teaches: [87, 89],
  setup: inCase(NINTH, {
    deck: [
      card("PeepholeA", "peephole"), card("PeepholeB", "peephole"), card("Stack", "stack_the_deck"), card("Jab", "jab"), card("Duck", "duck"),
      card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"), card("CaseFile", "case_file"), card("Gumshoe", "gumshoe"), card("RoughUp", "rough_up"),
      card("Shot", "shot_of_rye"), card("JabB", "jab"),
    ],
    shuffles: [["PeepholeA", "PeepholeB", "Stack", "Jab", "Duck", "Snoop", "SweetTalk", "CaseFile", "Gumshoe", "RoughUp", "Shot", "JabB"]],
    enemies: ninthFoes,
  }),
  script: [
    play("PeepholeA"),
    expect({ check: "scry", window: [], revealed: ["Snoop", "SweetTalk"] }),
    scry("SweetTalk", "Snoop"),
    expect({ check: "pile", pile: "window", is: ["SweetTalk", "Snoop"] }),
    // The second scry shows the two kept cards in their places and its two new ones after them, all four at once.
    play("PeepholeB"),
    expect({ check: "scry", window: ["SweetTalk", "Snoop"], revealed: ["CaseFile", "Gumshoe"] }),
    // Gumshoe goes in front, and Sweet Talk, kept by the first scry, is discarded now.
    scry("Gumshoe", "Snoop", "CaseFile"),
    expect({ check: "pile", pile: "window", is: ["Gumshoe", "Snoop", "CaseFile"] }, { check: "pile", pile: "discard", is: ["PeepholeA", "SweetTalk", "PeepholeB"] }),
    play("Stack"),
    expect({ check: "scry", window: ["Gumshoe", "Snoop", "CaseFile"], revealed: ["RoughUp", "Shot", "JabB"] }),
    scry("Gumshoe", "Snoop", "CaseFile", "RoughUp", "Shot", "JabB"),
    act({ do: "choose", card: "Jab" }),
    expect({ check: "pile", pile: "window", is: ["Jab", "Gumshoe", "Snoop", "CaseFile", "RoughUp", "Shot", "JabB"] }, { check: "hand", is: ["Duck"] }),
  ],
};

/** Each status you apply triggers what watches for it before the next is applied; a status from a relic is one you apply; 0 stacks apply nothing; a Habit's damage is not an attack. */
export const conArtist: RunExample = {
  kind: "run",
  id: "statuses-trigger-one-at-a-time",
  title: "Statuses you apply, one at a time",
  teaches: [64, 66, 79, 156],
  setup: inCase(NINTH, {
    relics: [relicId("swizzle_stick")],
    deck: [card("ConArtist", "con_artist"), card("MutualFriend", "mutual_friend"), card("Bourbon", "bourbon"), card("LowBlow", "low_blow"), card("Duck", "duck")],
    shuffles: [["ConArtist", "MutualFriend", "Bourbon", "LowBlow", "Duck"]],
    enemies: ninthFoes,
  }),
  script: [
    play("ConArtist"),
    play("MutualFriend", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 20 }, { check: "status", unit: "Mugger", status: "exposed", is: 1 }),
    play("Bourbon"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 16 }, { check: "enemyHp", enemy: "Pickpocket", is: 14 }, { check: "status", unit: "Mugger", status: "exposed", is: 2 }),
    play("LowBlow", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 10 }, { check: "status", unit: "Mugger", status: "exposed", is: 2 }),
  ],
};

/** At 10 Drunk he refuses another drink: no Drink card can be played, and what a drink adds past 10 is lost. */
export const drunkCap: RunExample = {
  kind: "run",
  id: "drunk-cap",
  title: "At 10 drinks he refuses another",
  teaches: [81],
  setup: inCase(NINTH, {
    relics: [relicId("gin_mill")],
    deck: [
      card("GinA", "bathtub_gin"),
      card("GinB", "bathtub_gin"),
      card("Bourbon", "bourbon"),
      card("Absinthe", "absinthe"),
      card("Jab", "jab"),
      card("Shot", "shot_of_rye"),
      card("Rotgut", "rotgut"),
      card("Duck", "duck"),
    ],
    shuffles: [["GinA", "GinB", "Bourbon", "Absinthe", "Jab", "Shot", "Rotgut", "Duck"]],
    enemies: ninthFoes,
  }),
  script: [
    // Gin Mill made Drunk 5 as the encounter started; turn 1 read it and dropped it to 4 (rule 13).
    expect({ check: "drunk", is: 4 }),
    play("GinA"),
    play("GinB"),
    play("Bourbon"),
    expect({ check: "drunk", is: 9 }, { check: "canPlay", card: "Absinthe", is: true }),
    // Drink 2 at 9: Drunk stops at 10, and Absinthe still draws its 3 cards.
    play("Absinthe"),
    expect(
      { check: "drunk", is: 10 },
      { check: "hand", is: ["Jab", "Shot", "Rotgut", "Duck"] },
      { check: "canPlay", card: "Shot", is: false },
      { check: "canPlay", card: "Rotgut", is: false },
      { check: "canPlay", card: "Duck", is: true },
      { check: "debuff", is: "Drunk 10: 80% miss, 80% dead symbols" },
    ),
  ],
};

/** Hesitate does nothing; the pattern goes on as if the changed action had happened. */
export const bluff: RunExample = {
  kind: "run",
  id: "bluff-and-hesitate",
  title: "Changing an intent to Hesitate",
  teaches: [56, 57],
  setup: inCase(NINTH, {
    deck: [card("Bluff", "bluff"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk")],
    shuffles: [
      ["Bluff", "Jab", "Duck", "Snoop", "SweetTalk"],
      ["Jab", "Duck", "Snoop", "SweetTalk"],
    ],
    enemies: ninthFoes,
  }),
  script: [
    expect({ check: "intent", actor: "Pickpocket", is: "Jostle 5" }),
    play("Bluff", "Pickpocket"),
    // The Mugger still swings for 3 (tune-attrition, 2026-12-05: he swings from his first turn).
    expect({ check: "intent", actor: "Pickpocket", is: "Hesitate" }, { check: "incoming", is: 3 }),
    endTurn(),
    after({ check: "hp", is: 67 }),
    expect({ check: "turn", is: 2 }, { check: "intent", actor: "Pickpocket", is: "Duck Away: gains 6 Block" }),
  ],
};


/** An effect that happens next turn is shown until it happens. */
export const nextTurn: RunExample = {
  kind: "run",
  id: "next-turn",
  title: "Effects that wait for next turn",
  teaches: [162],
  setup: inCase(NINTH, {
    deck: [card("FireEscape", "fire_escape"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk")],
    shuffles: [
      ["FireEscape", "Jab", "Duck", "Snoop", "SweetTalk"],
      ["Jab", "Duck", "Snoop", "SweetTalk", "FireEscape"],
    ],
    enemies: ninthFoes,
  }),
  script: [
    expect({ check: "nextTurn", are: [] }),
    play("FireEscape"),
    expect({ check: "block", is: 5 }, { check: "nextTurn", are: ["Next turn: gain 5 Block"] }),
    endTurn(),
    expect({ check: "turn", is: 2 }, { check: "block", is: 5 }, { check: "nextTurn", are: [] }),
  ],
};

/** A spent card counts as Paired if it was Paired when it left your hand. */
export const spentPaired: RunExample = {
  kind: "run",
  id: "spent-and-paired",
  title: "Spending Paired cards",
  teaches: [163],
  // Double Dealing left the pool (tune-cards, 2026-12-06); Marked Deck reads the same Paired spend.
  setup: inCase(NINTH, {
    relics: [relicId("marked_deck")],
    deck: [
      card("JabA", "jab"), card("JabB", "jab"), card("SweetTalk", "sweet_talk"), card("Duck", "duck"), card("Snoop", "snoop"),
      card("C6", "duck"), card("C7", "snoop"), card("C8", "duck"), card("C9", "snoop"), card("C10", "duck"), card("C11", "snoop"), card("C12", "duck"),
    ],
    shuffles: [["JabA", "JabB", "SweetTalk", "Duck", "Snoop", "C6", "C7", "C8", "C9", "C10", "C11", "C12"]],
    enemies: ninthFoes,
  }),
  script: [
    expect({ check: "paired", are: ["JabA", "JabB"] }),
    endTurn("JabA", "JabB"),
    // Two Paired cards spent: two cards more next turn.
    expect({ check: "hand", is: ["C6", "C7", "C8", "C9", "C10", "C11", "C12"] }),
  ],
};

/** "Cards you played this turn" never counts the card that reads it. */
export const playedThisTurn: RunExample = {
  kind: "run",
  id: "cards-played-this-turn",
  title: "Counting the cards played this turn",
  teaches: [164],
  setup: inCase(NINTH, {
    deck: [card("Jab", "jab"), card("Combination", "combination"), card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk")],
    shuffles: [["Jab", "Combination", "Duck", "Snoop", "SweetTalk"]],
    enemies: ninthFoes,
  }),
  script: [
    play("Jab", "Mugger"),
    play("Combination", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 22 }),
  ],
};

/** At most 30 cards can be played in one turn. */
const locks = Array.from({ length: 40 }, (_, i) => `Lock${i + 1}`);
export const thirtyPlays: RunExample = {
  kind: "run",
  id: "thirty-plays",
  title: "Thirty plays in a turn",
  teaches: [160],
  setup: inCase(NINTH, {
    deck: locks.map((l) => card(l, "pick_the_lock")),
    shuffles: [locks],
    enemies: ninthFoes,
  }),
  script: [
    ...locks.slice(0, 30).map((l) => play(l)),
    expect({ check: "energy", is: 3 }, { check: "canPlay", card: "Lock31", is: false }),
  ],
};

export const turnExamples: readonly RunExample[] = [nextTurn, spentPaired, playedThisTurn, thirtyPlays, habitAndEnergy, junkAndTargets, fullHand, emptyPiles, greasePalm, fillAndWildBooks, matchbook, pairedText, stackTheDeck, conArtist, drunkCap, bluff];
