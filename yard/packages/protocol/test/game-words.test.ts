// The text game's lines a game says its own way (harness unit HU, builder C): the relic word on a reward and the run
// line, the map's pay by the game's money and relic words with no clause for none, one goal line for a fight won only by
// clearing its room. A game that states none of these reads as the first game reads today, so its text digest holds.

import { describe, expect, it } from "vitest";
import type { EncounterView, MapView, Observation, RewardView, Words } from "@yard/core";
import { mapLines, renderObservation } from "../src/index.ts";
import { copy, encounterObservation } from "./fixtures.ts";

/** The hand-written fight (fixtures.ts) under words of its own. */
function fight(words: Partial<Words> = {}): Observation & { screen: EncounterView } {
  const o = copy(encounterObservation()) as Observation & { screen: EncounterView };
  return { ...o, words: { ...o.words!, ...words } };
}

/** The fight's observation turned into a reward of two relics, the run holding one. */
function relicReward(choice: "eliteRelic" | "prizeRelic", words: Partial<Words> = {}): string {
  const o = fight(words);
  const screen: RewardView = { view: "reward", choice: { choice, options: [{ relic: "mat" as never, name: "Stunt Mat", text: "Take 2 less from the first hit." }, { relic: "pad" as never, name: "The Old Padlock", text: "The first door you shut leaves its bars." }] } } as never;
  return renderObservation({ ...o, run: { ...o.run, relics: [{ relic: "bell" as never, name: "Bell", text: "Ring." }] as never }, screen } as never);
}

// Regression (ask beast T4-relic-words, the relic word's rest): the text game offered its trophies as "Choose a relic:"
// and listed them on the run line as "relics:".
describe("a relic by the game's word for one", () => {
  it("is offered and held by it, and as the first game says it where the game states none", () => {
    expect(relicReward("eliteRelic", { relic: "trophy" })).toContain("Choose a trophy:");
    expect(relicReward("eliteRelic", { relic: "trophy" })).toContain(", trophies: Bell");
    expect(relicReward("prizeRelic", { relic: "trophy" })).toContain("Take a trophy, or leave them:");
    expect(relicReward("eliteRelic")).toContain("Choose a relic:");
    expect(relicReward("eliteRelic")).toContain(", relics: Bell");
  });
});

// Regression (ask beast T4-money-words, the map's rest): the Ahead line said "Fight, 0 gold and a card" for a fight that
// pays no money, and "gold" for the game's prize money.
describe("the map's pay ahead", () => {
  const map = (gold: number): MapView =>
    ({
      stops: [
        { id: "0a", kind: "fight", row: 0, col: 0, says: `${gold} gold and a card`, pays: { gold, relic: false, card: true, takes: [] } },
        { id: "0b", kind: "elite", row: 0, col: 1, says: `${gold + 20} gold, a relic and a card`, pays: { gold: gold + 20, relic: true, card: true, takes: [] } },
        { id: "0c", kind: "rest", row: 0, col: 2, says: "heal 20 at most" },
      ],
      paths: [],
      kinds: { fight: "Fight", elite: "Hard fight", rest: "Rest" },
      at: null,
      next: ["0a", "0b", "0c"],
      rows: 0,
      hidden: 0,
    }) as never;
  const ahead = (m: MapView, w: Partial<Words> = {}) => mapLines(m, w).find((l) => l.startsWith("  Ahead:"));
  it("says it in the game's money and relic words, and no clause for no money", () => {
    expect(ahead(map(0), { money: "prize money", relic: "trophy" })).toBe("  Ahead: Fight, a card; Hard fight, 20 prize money, a trophy and a card; Rest, heal 20 at most.");
    expect(ahead(map(15), { money: "prize money" })).toBe("  Ahead: Fight, 15 prize money and a card; Hard fight, 35 prize money, a relic and a card; Rest, heal 20 at most.");
  });
  it("reads as the core's words where the game states none", () => {
    expect(ahead(map(15))).toBe("  Ahead: Fight, 15 gold and a card; Hard fight, 35 gold, a relic and a card; Rest, heal 20 at most.");
  });
});

// Regression (ask beast T5-clear-line): every ordinary fight said "Clear the room and the fight is won." beside "The last
// of them are in: cage the 3 standing to win the fight.", and only the first at Hard and boss fights.
describe("a fight won only by clearing its room", () => {
  const stage = (words: Partial<Words>, ft: EncounterView["fightThrough"]) => {
    const o = fight({ pass: "win", passed: "won", fight: "fight", beat: "cage", ruleNumbers: false, ...words });
    const screen = { ...o.screen, ifCleared: { then: "passed", comes: [], text: "the fight is won" }, fightThrough: ft } as EncounterView;
    return renderObservation({ ...o, screen } as never)
      .split("\n")
      .filter((l) => /standing|Clear the room/.test(l));
  };
  it("says its goal in one line at every tier, where the game says so", () => {
    expect(stage({ goal: "one" }, { standing: 3 })).toEqual(["Cage the 3 standing to win the fight."]);
    expect(stage({ goal: "one" }, null)).toEqual([`Cage the ${fight().screen.enemies.length} standing to win the fight.`]);
    expect(stage({ goal: "one" }, { standing: 2, coming: 1 })).toEqual(["Cage the 2 standing to win the fight before the one told comes in."]);
  });
  it("says both lines, as the first game does, where the game states none", () => {
    expect(stage({}, { standing: 3 })).toEqual(["Clear the room and the fight is won.", "The last of them are in: cage the 3 standing to win the fight."]);
  });
});
