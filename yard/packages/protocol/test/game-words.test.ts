// The text game's lines a game says its own way (harness unit HU, builder C): the relic word on a reward and the run
// line, the map's pay by the game's money and relic words with no clause for none, one goal line for a fight won only by
// clearing its room. A game that states none of these reads as the first game reads today, so its text digest holds.

import { describe, expect, it } from "vitest";
import type { EncounterView, GameEvent, MapView, Observation, RewardView, Words } from "@yard/core";
import { mapLines, narrate, renderObservation, spokenName } from "../src/index.ts";
import { copy, encounterObservation, uid } from "./fixtures.ts";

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
  // Regression (A1 r2, 2026-12-12): the pay built again from the data alone dropped every clause the data does not hold,
  // so delve's harder way lost its ore ("Hard fight, 30 gold and a card") and its bench its stated cards ("Bench, a card").
  it("keeps what a game's module pays and a prize's stated cards, in the game's words or the core's", () => {
    const m = {
      stops: [
        { id: "0a", kind: "vein", row: 0, col: 0, says: "30 gold, a card and 3 bluesilver ore", pays: { gold: 30, relic: false, card: true, takes: [] }, modules: [{ what: "ore", n: 3, words: "3 bluesilver ore" }] },
        { id: "0b", kind: "bench", row: 0, col: 1, says: "a Cairn, a Drystone Wall or a Hone", pays: { gold: 0, relic: false, card: true, takes: [] } },
        { id: "0c", kind: "elite", row: 0, col: 2, says: "0 gold, a relic, a card and 2 lake-iron ore", pays: { gold: 0, relic: true, card: true, takes: [] } },
      ],
      paths: [],
      kinds: { vein: "Hard fight", bench: "Bench", elite: "Elite" },
      at: null,
      next: ["0a", "0b", "0c"],
      rows: 0,
      hidden: 0,
    } as never;
    expect(ahead(m)).toBe("  Ahead: Hard fight, 30 gold, a card and 3 bluesilver ore; Bench, a Cairn, a Drystone Wall or a Hone; Elite, a relic, a card and 2 lake-iron ore.");
    expect(ahead(m, { money: "prize money", relic: "trophy" })).toBe("  Ahead: Hard fight, 30 prize money, a card and 3 bluesilver ore; Bench, a Cairn, a Drystone Wall or a Hone; Elite, a trophy, a card and 2 lake-iron ore.");
  });
  // Regression (A1 r2 verifier finding 7): a prize of no money has no money clause (core run/map.ts `prizePay`), and its
  // relic kept the core's word under a game's own.
  it("says a prize of no money's relic by the game's word", () => {
    const m = {
      stops: [{ id: "0a", kind: "stores", row: 0, col: 0, says: "a relic", pays: { gold: 0, relic: true, card: false, takes: [] } }],
      paths: [],
      kinds: { stores: "Stores" },
      at: null,
      next: ["0a"],
      rows: 0,
      hidden: 0,
    } as never;
    expect(ahead(m)).toBe("  Ahead: Stores, a relic.");
    expect(ahead(m, { relic: "trophy" })).toBe("  Ahead: Stores, a trophy.");
  });
  // Regression (test players of Mothlight's, 2026-12-23): a blow and a stop's whole choice stood in the line with no word of which stop.
  it("tells the stops of a kind by their places where they differ", () => {
    const stop = (id: string, kind: string, says: string) => ({ id, kind, row: 0, col: 0, says });
    const m = {
      stops: [stop("0a", "fight", "a card; 20 damage on turn 1"), stop("0b", "fight", "a card"), stop("0c", "fight", "a card"), stop("0d", "water", "Answer her: Lose 12 health.\nSail on: nothing."), stop("0e", "water", ""), stop("0f", "rest", "heal 20 at most")],
      paths: [], kinds: { fight: "Fight", water: "Dark water", rest: "Rest" }, at: null, next: [], rows: 0, hidden: 0,
    } as never;
    expect(mapLines(m).slice(2)).toEqual(["  Ahead: Rest, heal 20 at most.", "  Fight 0a: a card; 20 damage on turn 1.", "  Fight 0b, 0c: a card.", "  Dark water 0d: Answer her: Lose 12 health. Sail on: nothing."]);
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
    expect(stage({ goal: "one" }, { standing: 2, coming: 1 })).toEqual(["Cage the 2 standing to win the fight before one more comes in."]);
  });
  // Three test players of Mothlight's read "before the 2 told come in" of two that come out of a foe's own fall (2026-12-22).
  it("counts who comes in only as a foe falls with those to beat, never as something to be quicker than", () => {
    expect(stage({ goal: "one" }, { standing: 2, onFall: 2 })).toEqual(["Cage the 2 standing, and the 2 that come as they fall, to win the fight."]);
    expect(stage({}, { standing: 1, onFall: 1, coming: 2 })).toEqual(["Clear the room and the fight is won.", "Cage the 1 standing, and the one that comes as it falls, to win the fight before 2 more come in."]);
  });
  it("says both lines, as the first game does, where the game states none", () => {
    expect(stage({}, { standing: 3 })).toEqual(["Clear the room and the fight is won.", "The last of them are in: cage the 3 standing to win the fight."]);
  });
});

describe("the used-up pile (ask beast T5-used-up-pile)", () => {
  it("is named by the game's word for a card used up, and Exhausted where the game states none", () => {
    const pile = (t: string) => t.split("\n").find((l) => l.startsWith("Draw pile:"))!;
    const plain = { ...fight(), words: { ...fight().words!, exhaust: undefined } } as never;
    expect(pile(renderObservation(plain))).toMatch(/ Exhausted: \d+\./);
    expect(pile(renderObservation(fight({ exhaust: "Used up" })))).toMatch(/ Used up: \d+\./);
  });
});

// Regression (2026-12-23): The Beast's cards are used up, and its choice of cards to use up still said "exhaust".
describe("a choice of cards to use up", () => {
  const asked = (words: Partial<Words>, own?: { readonly pick: string; readonly done: string }) => {
    const o = fight(words), card = o.screen.window[0]!.uid;
    const at = { ...o, screen: { ...o.screen, pending: { choice: "exhaustFromHand", remaining: 2, ...(own === undefined ? {} : { own }) } }, legal: [{ key: "a", action: { t: "chooseCard", card } }, { key: "b", action: { t: "doneChoosing" } }] } as never;
    return { names: ["a", "b"].map((k) => spokenName(at, k)), line: renderObservation(at).split("\n").find((l) => l.startsWith("Choose up to"))! };
  };
  it("is said as using up where the game has a word of its own for it, and as the chassis says it where it has none", () => {
    const its = asked({ exhaust: "Used up" }), chassis = asked({ exhaust: undefined as never });
    expect(its.names[0]).toMatch(/^Use up /);
    expect(its.names[1]).toBe("Use up no more");
    expect(its.line).toBe("Choose up to 2 cards of your hand to use up.");
    expect(chassis.names[1]).toBe("Exhaust no more");
    expect(chassis.line).toBe("Choose up to 2 cards of your hand to Exhaust.");
    expect(asked({ exhaust: "Used up" }, { pick: "discard", done: "discard no more" }).names[1]).toBe("Discard no more");
  });
});

// Regression (a guest's play, 2026-12-23): a card used up straight from the draw pile went without a word, so a player
// never learned which of their cards was gone.
describe("cards used up straight from the draw pile", () => {
  const gone = (card: number, from: "unseen" | "window"): GameEvent => ({ e: "cardMoved", card: uid(card), from, to: "exhausted" }) as never;
  const said = (words: Partial<Words>): string[] => {
    const o = fight(words);
    return narrate([{ block: "turnEnd", label: "", children: [gone(1, "window"), gone(2, "unseen")] } as never], o, copy(o));
  };
  it("are named on one line, by the game's word for it", () => {
    const o = fight(), names = [1, 2].map((n) => o.run.deck.find((c) => c.uid === uid(n))!.name).join(", ");
    expect(said({ exhaust: "Burned" })).toEqual([`Burned: ${names}.`]);
    expect(said({})).toEqual([`Exhausted: ${names}.`]);
  });
});
