// Bible part 1 section 7.4: the wine cellar playtest as an executable example,
// replayed under encounter v2 (2026-12-04): Bridget among the barrels says the
// opening line, Find the bottle asks 3 (the maintainer's ruling 3), and one of
// Haller's friends stands with the rats. The stated randomness (the first
// shuffle, the shuffle at turn 3, three arrivals, his moves) is the setup; the
// script is line C of turn 1 and the plays of turns 2 and 3.

import type { Example } from "@yard/core";
import { actionId } from "@yard/core";
import { CASE_FILE, DUCK, GUMSHOE, JAB, ROUGH_UP, SHOT_OF_RYE, SNOOP, SWEET_TALK } from "../cards/starter.ts";
import { ONE_RAT, TWO_RATS, WINE_CELLAR } from "../act1/wine-cellar.ts";

const PUNCH = actionId("punch");

export const wineCellarExample: Example = {
  id: "wine-cellar",
  title: "Down in the Wine Cellar",
  teaches: [10, 13, 19, 21, 26, 27, 28, 31, 33, 39, 40, 47, 51, 53, 54, 65, 70, 76, 91, 95, 96, 98, 175, 184],
  setup: {
    case: WINE_CELLAR,
    difficulty: "regular",
    hp: 70,
    gold: 99,
    deck: [
      { label: "JabA", card: JAB, upgraded: false },
      { label: "JabB", card: JAB, upgraded: false },
      { label: "DuckA", card: DUCK, upgraded: false },
      { label: "DuckB", card: DUCK, upgraded: false },
      { label: "RoughUp", card: ROUGH_UP, upgraded: false },
      { label: "Snoop", card: SNOOP, upgraded: false },
      { label: "SweetTalk", card: SWEET_TALK, upgraded: false },
      { label: "Shot", card: SHOT_OF_RYE, upgraded: false },
      { label: "CaseFile", card: CASE_FILE, upgraded: false },
      { label: "Gumshoe", card: GUMSHOE, upgraded: false },
    ],
    relics: [],
    flags: [],
    shuffles: [
      ["JabA", "DuckA", "RoughUp", "Snoop", "Shot", "DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"],
      ["Snoop", "DuckA", "DuckB", "JabA", "RoughUp", "Shot", "CaseFile", "Gumshoe", "SweetTalk", "JabB"],
    ],
    // rng.arrival[cellar,1..3] = 1, 2, 1: the Scene's pick for the intent it does on each turn.
    picks: [
      { actor: "scene", turn: 1, action: ONE_RAT },
      { actor: "scene", turn: 2, action: TWO_RATS },
      { actor: "scene", turn: 3, action: ONE_RAT },
      { actor: "Goon", turn: 1, action: PUNCH },
      { actor: "Goon", turn: 2, action: PUNCH },
      { actor: "Goon", turn: 3, action: PUNCH },
    ],
    coins: [],
    enemies: { R1: 1, R2: 2, R3: 3, Goon: 4, R4: 5, R5: 6, R6: 7 },
  },
  script: [
    // Start [95]: Bridget says the opening line [175] from among the barrels, out of the fight [184]. R1 to R3 show
    // "Bite 3", for turn 2: nobody swings on turn 1. The Scene "1 Sewer Rat arrives".
    // Turn 1 [13]: energy 3, Drunk 0, five cards drawn, nothing Paired [91], incoming 0.
    {
      expect: [
        { check: "turn", is: 1 },
        // The words table's line (BUILD-WORDS W1, 2026-12-09).
        { check: "line", is: "Bridget: I dropped the bottle in the dark when the rats came, and now the door won't open!" },
        { check: "people", are: ["Bridget"] },
        { check: "energy", is: 3 },
        { check: "drunk", is: 0 },
        { check: "hp", is: 70 },
        { check: "hand", is: ["JabA", "DuckA", "RoughUp", "Snoop", "Shot"] },
        { check: "paired", are: [] },
        { check: "enemies", are: ["R1", "R2", "R3", "Goon"] },
        { check: "intent", actor: "R1", is: "Bite 3" },
        { check: "intent", actor: "R2", is: "Bite 3" },
        { check: "intent", actor: "R3", is: "Bite 3" },
        { check: "intent", actor: "Goon", is: "Punch 9" },
        { check: "intent", actor: "scene", is: "1 Sewer Rat arrives" },
        { check: "incoming", is: 0 },
        { check: "case", steps: [[0, 1], [0, 3], [0, 2], [0, 1]] },
      ],
    },
    // Line C: talk and kill. The line goes at the first action [175].
    { act: { do: "play", card: "JabA", target: "R1" } },
    { expect: [{ check: "line", is: null }, { check: "energy", is: 2 }, { check: "enemies", are: ["R2", "R3", "Goon"] }] },
    // Rough Up's 9 damage kills R2, so its Exposed does nothing [70].
    { act: { do: "play", card: "RoughUp", target: "R2" } },
    { expect: [{ check: "energy", is: 0 }, { check: "enemies", are: ["R3", "Goon"] }, { check: "incoming", is: 0 }] },
    // End of turn [21]: no Hunch [26]; lips fills step 1 and lens moves on [27, 33]; no Floor. R3 is just in and R4 arrives [54].
    { act: { do: "endTurn", spend: ["Shot", "Snoop"], optionalFirst: false } },
    { afterEnemyTurn: [{ check: "case", steps: ["done", [1, 3], [0, 2], [0, 1]] }, { check: "hp", is: 70 }, { check: "enemies", are: ["R3", "Goon", "R4"] }] },
    // Turn 2: Drunk stays 0, since Shot was spent [10]. Nothing Paired. Incoming 3, 9 and 3.
    {
      expect: [
        { check: "turn", is: 2 },
        { check: "energy", is: 3 },
        { check: "drunk", is: 0 },
        { check: "hand", is: ["DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"] },
        { check: "paired", are: [] },
        { check: "intent", actor: "R3", is: "Bite 3" },
        { check: "intent", actor: "R4", is: "Bite 3" },
        { check: "intent", actor: "scene", is: "2 Sewer Rats arrive" },
        { check: "incoming", is: 15 },
      ],
    },
    { act: { do: "play", card: "JabB", target: "R3" } },
    { expect: [{ check: "energy", is: 2 }, { check: "enemies", are: ["Goon", "R4"] }] },
    { act: { do: "play", card: "DuckB", target: null } },
    { expect: [{ check: "energy", is: 1 }, { check: "block", is: 5 }] },
    { act: { do: "play", card: "SweetTalk", target: "Goon" } },
    { expect: [{ check: "energy", is: 0 }, { check: "status", unit: "Goon", status: "shaken", is: 2 }, { check: "intent", actor: "Goon", is: "Punch 6" }] },
    // Lens and book fill step 2; the second lens is lost [28] and the key moves on to step 3 [33]. The Goon punches for
    // 9 x 2/3 = 6, 5 of it into Block [65], and R4 bites for 3; R5 and R6 arrive; the Goon's Shaken drops [76].
    { act: { do: "endTurn", spend: ["CaseFile", "Gumshoe"], optionalFirst: false } },
    {
      afterEnemyTurn: [
        { check: "case", steps: ["done", "done", [1, 2], [0, 1]] },
        { check: "hp", is: 66 },
        { check: "block", is: 0 },
        { check: "enemies", are: ["Goon", "R4", "R5", "R6"] },
        { check: "status", unit: "Goon", status: "shaken", is: 1 },
      ],
    },
    // Turn 3: Block removed; the draw pile is empty, so the discard pile is shuffled [19] and Snoop, Duck A, Duck B,
    // Jab A and Rough Up are drawn. The Ducks share key and Jab A and Rough Up share boot [91]. Bridget waits at the
    // stair foot. The rats ate 2 of the candle, then 1: 3 of its 6 are left.
    {
      expect: [
        { check: "turn", is: 3 },
        { check: "block", is: 0 },
        { check: "drunk", is: 0 },
        { check: "hand", is: ["Snoop", "DuckA", "DuckB", "JabA", "RoughUp"] },
        { check: "paired", are: ["DuckA", "DuckB", "JabA", "RoughUp"] },
        { check: "intent", actor: "Goon", is: "Punch 6" },
        { check: "intent", actor: "R4", is: "Bite 3" },
        { check: "intent", actor: "R5", is: "Bite 3" },
        { check: "intent", actor: "R6", is: "Bite 3" },
        { check: "intent", actor: "scene", is: "1 Sewer Rat arrives" },
        { check: "tell", is: null },
        { check: "people", are: ["Bridget"] },
      ],
    },
    // The key fills step 3 and the boot moves on and fills step 4, the last step, and the encounter ends at once [39, 40].
    // Heal [96], capped at 70 [98]; 12 gold, the roll of its 12 to 20 [96].
    { act: { do: "endTurn", spend: ["DuckA", "JabA"], optionalFirst: false } },
    { expect: [{ check: "ended", result: "victory", way: "cracked" }, { check: "turn", is: 3 }, { check: "hp", is: 70 }, { check: "gold", is: 111 }] },
  ],
};
