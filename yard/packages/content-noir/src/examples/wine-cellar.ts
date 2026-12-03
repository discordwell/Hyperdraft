// Bible part 1 section 7.4: the wine cellar playtest as an executable example.
// The stated randomness (three shuffles, three arrivals) is the setup; the
// script is line C of turn 1 and the plays of turns 2 and 3. Every check is a
// number the bible's replay states.

import type { Example } from "@yard/core";
import { CASE_FILE, DUCK, GUMSHOE, JAB, ROUGH_UP, SHOT_OF_RYE, SNOOP, SWEET_TALK } from "../cards/starter.ts";
import { ONE_RAT, TWO_RATS, WINE_CELLAR } from "../cases/wine-cellar.ts";

export const wineCellarExample: Example = {
  id: "wine-cellar",
  title: "Down in the Wine Cellar",
  teaches: [10, 13, 16, 19, 21, 26, 27, 28, 31, 33, 39, 40, 47, 51, 53, 54, 65, 70, 76, 84, 91, 95, 96, 98],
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
    enemies: { R1: 1, R2: 2, R3: 3, R4: 4, R5: 5, R6: 6 },
  },
  script: [
    // Turn 1, line C: talk and kill.
    { expect: [{ check: "turn", is: 1 }, { check: "hand", is: ["JabA", "DuckA", "RoughUp", "Snoop", "Shot"] }, { check: "paired", are: [] }] },
    { act: { do: "play", card: "JabA", target: "R1" } },
    { act: { do: "play", card: "RoughUp", target: "R2" } },
    { act: { do: "endTurn", spend: ["Shot", "Snoop"], optionalFirst: false } },
    { afterEnemyTurn: [{ check: "case", steps: ["done", [1, 2], [0, 2], [0, 1]] }, { check: "hp", is: 68 }, { check: "enemies", are: ["R3", "R4"] }] },
    // Turn 2.
    { expect: [{ check: "turn", is: 2 }, { check: "drunk", is: 0 }, { check: "hand", is: ["DuckB", "CaseFile", "JabB", "Gumshoe", "SweetTalk"] }] },
    { act: { do: "play", card: "CaseFile", target: null } },
    { expect: [{ check: "paired", are: ["SweetTalk", "Shot"] }, { check: "hand", is: ["DuckB", "JabB", "Gumshoe", "SweetTalk", "Shot", "DuckA"] }] },
    { act: { do: "play", card: "Shot", target: null } },
    { act: { do: "play", card: "JabB", target: "R3" } },
    { act: { do: "play", card: "DuckA", target: null } },
    { act: { do: "play", card: "SweetTalk", target: "R4" } },
    { expect: [{ check: "energy", is: 0 }] },
    { act: { do: "endTurn", spend: ["Gumshoe", "DuckB"], optionalFirst: false } },
    { afterEnemyTurn: [{ check: "drunk", is: 1 }, { check: "case", steps: ["done", "done", "done", [0, 1]] }, { check: "hp", is: 68 }, { check: "block", is: 4 }, { check: "enemies", are: ["R4", "R5", "R6"] }] },
    // Turn 3: Block removed, Drunk drops to 0 at the turn's start.
    { expect: [{ check: "turn", is: 3 }, { check: "block", is: 0 }, { check: "drunk", is: 0 }, { check: "paired", are: ["JabA", "RoughUp"] }, { check: "hand", is: ["Snoop", "JabA", "RoughUp", "SweetTalk", "DuckB"] }] },
    { act: { do: "endTurn", spend: ["SweetTalk"], optionalFirst: false } },
    { expect: [{ check: "ended", result: "victory" }, { check: "turn", is: 3 }, { check: "hp", is: 70 }, { check: "gold", is: 114 }] },
  ],
};
