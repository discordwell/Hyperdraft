// A game's hints (src/hints.ts; the owner, 2026-12-24) in the one form every wiki reads: what is missing from them, and
// what they name that the game does not have, is said a line each.

import { describe, expect, it } from "vitest";
import type { HintIds, Hints } from "../src/hints.ts";
import { hintFaults, mistakeOf } from "../src/hints.ts";

const ids: HintIds = { cards: new Set(["cut", "wall"]), relics: new Set(["lamp"]), foes: new Set(["crab", "gull"]) };
const whole: Hints = {
  play: ["You play cards, then end your turn."],
  ways: [{ name: "The wall", lines: ["Build a wall."], cards: ["wall"], relics: ["lamp"] }],
  mistakes: ["You keep a wall for later. It falls as your turn starts."],
  helps: { crab: "Hit it once.", gull: "Hit it twice." },
  pairs: { wall: { cards: ["cut"] }, lamp: { cards: ["wall"], line: "It lights the wall." } },
};

describe("a game's hints", () => {
  it("are found whole where every foe has its line and every id is the game's", () => {
    expect(hintFaults(whole, ids)).toEqual([]);
  });

  it("say which foe has no line and which id is nobody's", () => {
    const faults = hintFaults({ ...whole, ways: [{ name: "The wall", lines: [], cards: ["walls"] }, { name: "Luck", lines: ["Hope."] }], helps: { crab: "Hit it once.", crabb: "?" }, pairs: { boat: { relics: ["sail"] } } }, ids);
    expect(faults).toEqual([
      "ways, The wall: no card has the id walls",
      "ways, Luck: it names nothing it is built on",
      "helps: no foe has the id crabb",
      "helps: gull has no line",
      "pairs: nothing has the id boat",
      "pairs, boat: no relic has the id sail",
    ]);
  });

  it("read a mistake as what is done and what to do instead", () => {
    expect(mistakeOf("You keep Block for later. It is gone when your next turn starts.")).toEqual({ wrong: "You keep Block for later.", instead: "It is gone when your next turn starts." });
    expect(mistakeOf("You wait for Mr. Hook. [Cut] does as well.")).toEqual({ wrong: "You wait for Mr. Hook.", instead: "[Cut] does as well." });
    expect(mistakeOf("You wait.")).toEqual({ wrong: "You wait.", instead: "" });
  });
});
