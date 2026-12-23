// Examples of the forms the doubled pool is built on (2026-12-19, the owner: "I'd like you to try doubling the number
// of cards!"), one for each of F1 to F6; F0's, a repeat that moves on, is hits-move-on (case.ts). Each plays a card or
// relic of that pool as a player meets it: a scry bonus that waits on a condition, a wild that counts as a boot, damage
// read from your Block, a Habit that answers your Grit, a Habit that answers its own text, and a relic's scry inside a
// Drink card's play.

import type { RunExample } from "@yard/core";
import { relicId } from "@yard/core";
import { card, endTurn, expect, inCase, play, scry } from "./dsl.ts";

const NINTH = "ninth_street_shakedown";
const ninthFoes = { Mugger: 1, Pickpocket: 2 };

/** F1: Shot Glass adds to a scry only while your Drunk is 2 or more. Snoop scries 3 sober, and 5 after two drinks. */
export const scryMoreWhenDrunk: RunExample = {
  kind: "run",
  id: "scry-more-when-drunk",
  title: "A scry bonus that waits on your Drunk",
  teaches: [80, 86],
  setup: inCase(NINTH, {
    deck: [
      card("SnoopA", "snoop"), card("SnoopB", "snoop"), card("ShotA", "shot_of_rye"), card("ShotB", "shot_of_rye"), card("Jab", "jab"),
      card("DuckA", "duck"), card("DuckB", "duck"), card("DuckC", "duck"), card("JabB", "jab"), card("JabC", "jab"),
      card("SweetTalk", "sweet_talk"), card("CaseFile", "case_file"), card("Gumshoe", "gumshoe"), card("RoughUp", "rough_up"),
    ],
    shuffles: [["SnoopA", "SnoopB", "ShotA", "ShotB", "Jab", "DuckA", "DuckB", "DuckC", "JabB", "JabC", "SweetTalk", "CaseFile", "Gumshoe", "RoughUp"]],
    enemies: ninthFoes,
    relics: [relicId("shot_glass")],
  }),
  script: [
    // Sober, the glass adds nothing: Snoop scries its own 3.
    play("SnoopA"),
    expect({ check: "drunk", is: 0 }, { check: "scry", window: [], revealed: ["DuckA", "DuckB", "DuckC"] }),
    scry("DuckA", "DuckB", "DuckC"),
    expect({ check: "pile", pile: "window", is: ["DuckB", "DuckC"] }),
    play("ShotA"),
    play("ShotB"),
    expect({ check: "drunk", is: 2 }),
    // The first of them drew the two cards kept (the glass's other use). At Drunk 2 the same card scries 2 more: five new cards.
    play("SnoopB"),
    expect({ check: "scry", window: [], revealed: ["JabB", "JabC", "SweetTalk", "CaseFile", "Gumshoe"] }),
  ],
};

/** F2: a wild counts as a boot where a text names a boot card. Working Stiff pays for Jab and for Peephole, and not for Duck. */
export const wildIsABootCard: RunExample = {
  kind: "run",
  id: "a-wild-is-a-boot-card",
  title: "A wild card spent counts as a boot card",
  teaches: [2, 22],
  setup: inCase(NINTH, {
    deck: [card("WorkingStiff", "working_stiff"), card("Jab", "jab"), card("Peephole", "peephole"), card("Duck", "duck"), card("Snoop", "snoop")],
    shuffles: [["WorkingStiff", "Jab", "Peephole", "Duck", "Snoop"], ["Duck", "Snoop", "Jab", "Peephole"]],
    enemies: ninthFoes,
  }),
  script: [
    play("WorkingStiff"),
    expect({ check: "pile", pile: "habits", is: ["WorkingStiff"] }),
    // Jab shows a boot and Peephole a wild: each is a boot card, so each spend gains 2 Grit.
    endTurn("Jab", "Peephole"),
    expect({ check: "turn", is: 2 }, { check: "status", unit: "player", status: "grit", is: 4 }),
    // Duck shows a key and Snoop a lens: no boot card is spent, and no Grit comes.
    endTurn("Duck", "Snoop"),
    expect({ check: "turn", is: 3 }, { check: "status", unit: "player", status: "grit", is: 4 }),
  ],
};

/** F3: Stiff-Arm deals damage equal to your Block and leaves the Block where it is. */
export const damageFromBlock: RunExample = {
  kind: "run",
  id: "damage-equal-to-your-block",
  title: "Damage equal to your Block",
  teaches: [72],
  setup: inCase(NINTH, {
    deck: [card("DuckA", "duck"), card("DuckB", "duck"), card("StiffArm", "stiff_arm"), card("Jab", "jab"), card("Snoop", "snoop")],
    shuffles: [["DuckA", "DuckB", "StiffArm", "Jab", "Snoop"]],
    enemies: ninthFoes,
  }),
  script: [
    play("DuckA"),
    play("DuckB"),
    expect({ check: "block", is: 10 }, { check: "enemyHp", enemy: "Mugger", is: 32 }),
    play("StiffArm", "Mugger"),
    expect({ check: "enemyHp", enemy: "Mugger", is: 22 }, { check: "block", is: 10 }),
  ],
};

/** F4: "Whenever you gain Grit" happens once for each gain, whatever its size: Mean Streak's own 2 Grit is one gain and Knuckle Up's 3 another. */
export const wheneverYouGainGrit: RunExample = {
  kind: "run",
  id: "whenever-you-gain-grit",
  title: "A Habit that answers each gain of Grit",
  teaches: [73, 78],
  setup: inCase(NINTH, {
    deck: [card("MeanStreak", "mean_streak"), card("KnuckleUp", "knuckle_up"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop")],
    shuffles: [["MeanStreak", "KnuckleUp", "Jab", "Duck", "Snoop"]],
    enemies: ninthFoes,
  }),
  script: [
    play("MeanStreak"),
    play("KnuckleUp"),
    expect(
      { check: "status", unit: "player", status: "grit", is: 5 },
      { check: "status", unit: "Mugger", status: "bleeding", is: 4 },
      { check: "status", unit: "Pickpocket", status: "bleeding", is: 4 },
    ),
  ],
};

/** F5: a Habit is in play as its own text happens, so Hothead's own 2 Grit sets off its "Whenever you gain Grit". */
export const habitHearsItsOwnText: RunExample = {
  kind: "run",
  id: "a-habit-answers-its-own-text",
  title: "A Habit answers what it does as you play it",
  teaches: [5],
  setup: inCase(NINTH, {
    deck: [card("Hothead", "short_fuse"), card("Jab", "jab"), card("Duck", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk")],
    shuffles: [["Hothead", "Jab", "Duck", "Snoop", "SweetTalk"]],
    enemies: ninthFoes,
  }),
  script: [
    expect({ check: "enemyHp", enemy: "Mugger", is: 32 }, { check: "enemyHp", enemy: "Pickpocket", is: 18 }),
    play("Hothead"),
    // Its 2 Grit is a gain of Grit with the Habit already in play: 6 damage to all enemies. A Habit's damage is no attack, so Grit adds nothing to it.
    expect(
      { check: "pile", pile: "habits", is: ["Hothead"] },
      { check: "status", unit: "player", status: "grit", is: 2 },
      { check: "enemyHp", enemy: "Mugger", is: 26 },
      { check: "enemyHp", enemy: "Pickpocket", is: 12 },
    ),
  ],
};

/**
 * F6, the owner's relic (2026-12-19: "an artifact that makes it so that every time you drink you scry 2"): Corner
 * Booth's scry is the last step of the Drink card's own play, so it comes before Bar Tab's draw, which watches for the
 * card. The draw then takes the card the scry put in front.
 */
export const drinkThenScry: RunExample = {
  kind: "run",
  id: "a-drink-that-scries",
  title: "A relic's scry inside a Drink card's play",
  teaches: [173],
  setup: inCase(NINTH, {
    deck: [
      card("Shot", "shot_of_rye"), card("Jab", "jab"), card("DuckA", "duck"), card("Snoop", "snoop"), card("SweetTalk", "sweet_talk"),
      card("CaseFile", "case_file"), card("Gumshoe", "gumshoe"), card("RoughUp", "rough_up"), card("DuckB", "duck"),
    ],
    shuffles: [["Shot", "Jab", "DuckA", "Snoop", "SweetTalk", "CaseFile", "Gumshoe", "RoughUp", "DuckB"]],
    enemies: ninthFoes,
    relics: [relicId("corner_booth"), relicId("bar_tab")],
  }),
  script: [
    play("Shot"),
    // The card's own text is done (1 energy, 1 Drunk) and its play stops for the Booth's scry. Bar Tab has not drawn yet.
    expect(
      { check: "energy", is: 4 },
      { check: "drunk", is: 1 },
      { check: "scry", window: [], revealed: ["CaseFile", "Gumshoe"] },
      { check: "hand", is: ["Jab", "DuckA", "Snoop", "SweetTalk"] },
    ),
    // Gumshoe goes in front. Then the play ends, and Bar Tab draws it.
    scry("Gumshoe", "CaseFile"),
    expect({ check: "hand", is: ["Jab", "DuckA", "Snoop", "SweetTalk", "Gumshoe"] }, { check: "pile", pile: "window", is: ["CaseFile"] }),
  ],
};

export const formExamples: readonly RunExample[] = [scryMoreWhenDrunk, wildIsABootCard, damageFromBlock, wheneverYouGainGrit, habitHearsItsOwnText, drinkThenScry];
