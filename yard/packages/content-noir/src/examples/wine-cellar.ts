// Bible part 1 section 7.4: the wine cellar playtest as an executable example.
// The stated randomness (three shuffles, three arrivals, the last wave's coin) is the setup; the
// script is line C of turn 1 and the plays of turns 2 and 3. Every check is a
// number the bible's replay states.

import type { Example } from "@yard/core";
import { CASE_FILE, DUCK, GUMSHOE, JAB, ROUGH_UP, SHOT_OF_RYE, SNOOP, SWEET_TALK } from "../cards/starter.ts";
import { ONE_RAT, TWO_RATS, WINE_CELLAR } from "../act1/wine-cellar.ts";

export const wineCellarExample: Example = {
  id: "wine-cellar",
  title: "Down in the Wine Cellar",
  teaches: [10, 13, 16, 19, 21, 26, 27, 28, 31, 33, 39, 40, 47, 51, 53, 54, 65, 70, 76, 91, 95, 96, 98, 165],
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
      ["Shot", "DuckA", "Snoop", "JabA", "RoughUp"],
      ["SweetTalk", "DuckB", "CaseFile", "Gumshoe", "JabB", "Shot", "DuckA"],
    ],
    // rng.arrival[cellar,1..3] = 1, 2, 1: the Scene's pick for the intent it does on each turn.
    picks: [
      { actor: "scene", turn: 1, action: ONE_RAT },
      { actor: "scene", turn: 2, action: TWO_RATS },
      { actor: "scene", turn: 3, action: ONE_RAT },
    ],
    // rng.coin[cellar,wave 2] = turn 5: the last wave's coin (rule 178), so no tell shows on turn 3 (rule 179).
    coins: [{ wave: 0, later: true }],
    enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6 },
  },
  script: [
    // Start [95]: R1 to R3 show "Bite 2", the Scene "1 Sewer Rat arrives".
    // Turn 1 [13]: energy 3, Drunk 0, five cards drawn, nothing Paired [91], incoming 6.
    {
      expect: [
        { check: "turn", is: 1 },
        { check: "energy", is: 3 },
        { check: "drunk", is: 0 },
        { check: "hp", is: 70 },
        { check: "hand", is: ["JabA", "DuckA", "RoughUp", "Snoop", "Shot"] },
        { check: "paired", are: [] },
        { check: "enemies", are: ["R1", "R2", "R3"] },
        { check: "intent", actor: "R1", is: "Bite 2" },
        { check: "intent", actor: "R2", is: "Bite 2" },
        { check: "intent", actor: "R3", is: "Bite 2" },
        { check: "intent", actor: "scene", is: "1 Sewer Rat arrives" },
        { check: "incoming", is: 6 },
        { check: "case", steps: [[0, 1], [0, 2], [0, 2], [0, 1]] },
      ],
    },
    // Line C: talk and kill.
    { act: { do: "play", card: "JabA", target: "R1" } },
    { expect: [{ check: "energy", is: 2 }, { check: "enemies", are: ["R2", "R3"] }] },
    // Rough Up's 9 damage kills R2, so its Exposed does nothing [70].
    { act: { do: "play", card: "RoughUp", target: "R2" } },
    { expect: [{ check: "energy", is: 0 }, { check: "enemies", are: ["R3"] }, { check: "incoming", is: 2 }] },
    // End of turn [21]: no Hunch [26]; lips fills step 1 and lens moves on [27, 33]; no Floor. R3 bites for 2 [65]; R4 arrives [54].
    { act: { do: "endTurn", spend: ["Shot", "Snoop"], optionalFirst: false } },
    { afterEnemyTurn: [{ check: "case", steps: ["done", [1, 2], [0, 2], [0, 1]] }, { check: "hp", is: 68 }, { check: "enemies", are: ["R3", "R4"] }] },
    // Turn 2: Drunk stays 0, since Shot was spent [10]. Nothing Paired. Incoming 4.
    {
      expect: [
        { check: "turn", is: 2 },
        { check: "energy", is: 3 },
        { check: "drunk", is: 0 },
        { check: "hand", is: ["DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"] },
        { check: "paired", are: [] },
        { check: "intent", actor: "R3", is: "Bite 2" },
        { check: "intent", actor: "R4", is: "Bite 2" },
        { check: "intent", actor: "scene", is: "2 Sewer Rats arrive" },
        { check: "incoming", is: 4 },
      ],
    },
    // Case File: the discard pile is shuffled [16, 19]; Shot lands right of Sweet Talk and both are Paired [91].
    { act: { do: "play", card: "CaseFile", target: null } },
    { expect: [{ check: "energy", is: 2 }, { check: "paired", are: ["SweetTalk", "Shot"] }, { check: "hand", is: ["DuckB", "JabB", "Gumshoe", "SweetTalk", "Shot", "DuckA"] }] },
    // Shot: energy 3, Drunk 1, which is not above 2, so it will be no bill [165] (2026-12-03: the bill replaced rule 84).
    { act: { do: "play", card: "Shot", target: null } },
    { expect: [{ check: "energy", is: 3 }, { check: "drunk", is: 1 }, { check: "nextBill", is: null }] },
    { act: { do: "play", card: "JabB", target: "R3" } },
    { expect: [{ check: "energy", is: 2 }, { check: "enemies", are: ["R4"] }] },
    { act: { do: "play", card: "DuckA", target: null } },
    { expect: [{ check: "energy", is: 1 }, { check: "block", is: 5 }] },
    { act: { do: "play", card: "SweetTalk", target: "R4" } },
    { expect: [{ check: "energy", is: 0 }, { check: "status", unit: "R4", status: "shaken", is: 2 }, { check: "intent", actor: "R4", is: "Bite 1" }] },
    // Lens fills step 2, both keys fill step 3. R4 bites for 2 x 0.75 = 1 into Block [65]; R5 and R6 arrive; R4's Shaken drops [76].
    { act: { do: "endTurn", spend: ["Gumshoe", "DuckB"], optionalFirst: false } },
    {
      afterEnemyTurn: [
        { check: "drunk", is: 1 },
        { check: "case", steps: ["done", "done", "done", [0, 1]] },
        { check: "hp", is: 68 },
        { check: "block", is: 4 },
        { check: "enemies", are: ["R4", "R5", "R6"] },
        { check: "status", unit: "R4", status: "shaken", is: 1 },
      ],
    },
    // Turn 3: Block removed, the bill reads Drunk 1, no bill, so nothing is rolled [165], and Drunk drops to 0; Snoop, Jab A, Rough Up, then the shuffle, then Sweet Talk and Duck B [19]. Rough Up and Jab A share boot [91].
    {
      expect: [
        { check: "turn", is: 3 },
        { check: "block", is: 0 },
        { check: "drunk", is: 0 },
        { check: "blurred", are: [] },
        { check: "reeling", is: false },
        { check: "hand", is: ["Snoop", "JabA", "RoughUp", "SweetTalk", "DuckB"] },
        { check: "paired", are: ["JabA", "RoughUp"] },
        { check: "intent", actor: "R4", is: "Bite 1" },
        { check: "intent", actor: "R5", is: "Bite 2" },
        { check: "intent", actor: "R6", is: "Bite 2" },
        { check: "intent", actor: "scene", is: "1 Sewer Rat arrives" },
      ],
    },
    // Lips fills step 4, the last step, and the encounter ends at once [39, 40]. Heal 5 capped at 70 [98]; 15 gold [96].
    { act: { do: "endTurn", spend: ["SweetTalk"], optionalFirst: false } },
    { expect: [{ check: "ended", result: "victory" }, { check: "turn", is: 3 }, { check: "hp", is: 70 }, { check: "gold", is: 114 }] },
  ],
};
