// What middling cards cost a chosen deck (src/added-cards.ts), on the map fixture: the boards kept, the cards added, and
// the arms compared board by board.

import { describe, expect, it } from "vitest";
import type { ArmRow, Kept, Offer } from "../src/added-cards.ts";
import { addedTo, armRow, boardRun, leftCards, readArms, withCards } from "../src/added-cards.ts";
import { game } from "../../../games/stub-map/content/index.ts";

const greedy = { bot: "greedy" as const };
const firstBoard = (): Kept => {
  for (let s = 1; s < 30; s++) {
    const [b] = boardRun(game, greedy, s, "regular", ["normal"]).boards.slice(-1);
    if (b !== undefined) return b;
  }
  throw new Error("no run met a fight");
};

describe("the cards a player nearly always leaves", () => {
  const offers: Offer[] = Array.from({ length: 20 }, (_, i) => ({ act: 1, offered: ["good", "poor", i < 5 ? "seldom" : "other"], took: i === 0 ? "poor" : "good" }));
  it("are those offered often enough and taken seldom enough", () => {
    expect(leftCards(offers)).toEqual([{ card: "poor", offered: 20, took: 1 }, { card: "other", offered: 15, took: 0 }]);
  });
});

describe("a kept board", () => {
  const board = firstBoard();
  const left = ["a", "b", "c", "d", "e"];
  it("is given three cards that begin with the one, and other boards draw their own", () => {
    const three = addedTo(board, "three", left, "junk");
    expect(three).toHaveLength(3);
    expect(addedTo(board, "one", left, "junk")).toEqual(three.slice(0, 1));
    expect(addedTo(board, "none", left, "junk")).toEqual([]);
    expect(addedTo(board, "dead", left, "junk")).toEqual(["junk", "junk", "junk"]);
    const firsts = new Set(Array.from({ length: 30 }, (_, i) => addedTo({ ...board, seed: i }, "one", left, "junk")[0]));
    expect(firsts.size).toBe(left.length);
  });
  it("gains the cards and is itself left as it was", () => {
    const junk = game.content.hardJunk;
    const had = Object.keys(board.board!.run.deck).length;
    const more = withCards(board.board!, [junk, junk, junk]);
    expect(Object.values(more.run.deck).filter((c) => c.card === junk).length - Object.values(board.board!.run.deck).filter((c) => c.card === junk).length).toBe(3);
    expect(Object.keys(board.board!.run.deck)).toHaveLength(had);
  });
  it("plays the same fights each time an arm is asked for, one a shuffle", () => {
    const ask = { difficulty: "regular" as const, board, arm: "none" as const, cards: [], samples: 4 };
    const a = armRow(game, greedy, ask);
    expect(a.fights).toHaveLength(4);
    expect(armRow(game, greedy, ask)).toEqual(a);
  });
});

describe("the arms", () => {
  const row = (seed: number, arm: ArmRow["arm"], won: boolean, lost: number): ArmRow => ({ seed, act: 2, caseId: "boss", arm, cards: [], fights: [{ won, lost, turns: 3 }] });
  it("are read against the same board with nothing added, and a board without that pair is left out", () => {
    const rows = [1, 2, 3, 4].flatMap((s) => [row(s, "none", true, 10 * s), row(s, "three", s > 1, 10 * s + 6)]);
    const read = readArms([...rows, row(9, "three", false, 70)]);
    const three = read.get("three")!;
    expect(three.boards).toBe(4);
    expect(three.lostGap).toEqual([6, 6, 6]);
    expect(three.wonGap[0]).toBe(-0.25);
    expect(read.has("dead")).toBe(false);
  });
});
