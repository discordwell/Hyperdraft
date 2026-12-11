// The row (2.2, 6.1; the T4 architect's unit "work"): the end-turn payload's grammar, what makes a row legal, how the
// turn search grows it, and its name. Promise 2's width part and promise 19's laying part.

import { describe, expect, it } from "vitest";
import { grown, grownInto, payloadOf, rowName, rowOf, rowProblem } from "../mechanics/course/row.ts";
import { faceOf, freeBlocks, work } from "../mechanics/course/work.ts";
import type { Laid } from "../mechanics/types.ts";
import { BLUESILVER, courseOf, fakeFight, inHand, lay, rulesOf, viewOf } from "./helpers/fake-port.ts";

const FREE4 = [true, true, true, true];

describe("the row's payload", () => {
  it("reads uid@block pairs left to right, and writes them back the same", () => {
    expect(rowOf("")).toEqual([]);
    expect(rowOf("12@0,15@1")).toEqual([{ uid: 12, at: 0 }, { uid: 15, at: 1 }]);
    for (const p of ["", "3@0", "12@0,15@1", "7@2,8@5,104@7"]) expect(payloadOf(rowOf(p)!)).toBe(p);
  });

  it("refuses text that is not a row, and any second spelling of one", () => {
    for (const p of ["12@", "@1", "a@1", "12@0,", ",12@0", " 12@0", "12@0 ", "12@-1", "0@1", "012@0", "12@01", "12:0", "12@0;15@1", "1.5@0"]) expect(rowOf(p), p).toBeNull();
  });
});

describe("what makes a row legal (2.2)", () => {
  const hand = [inHand(1, "pick"), inHand(2, "mattock"), inHand(3, "chisel")];

  it("promise 2: a card's width is its only cost: a Mattock is refused without two touching free blocks", () => {
    // A wall stands in the second block: the Mattock fits in the third and fourth, and nowhere it would cross the wall.
    const v = viewOf([true, false, true, true], 3, hand);
    expect(rowProblem(v, [{ uid: 2, at: 2 }])).toBeNull();
    expect(rowProblem(v, [{ uid: 2, at: 0 }])).toBe("card #2 is 2 blocks wide, and block 2 is not free");
    expect(rowProblem(viewOf([true, true, false, true], 3, hand), [{ uid: 2, at: 3 }])).toBe("card #2 is 2 blocks wide, so from block 4 it runs past the course's 4 blocks");
    expect(grown(v, []).filter((r) => r[0]!.uid === 2)).toEqual([[{ uid: 2, at: 2 }]]);
  });

  it("refuses a card not in the hand, a card laid twice, a row not left to right, and blocks taken twice", () => {
    const v = viewOf(FREE4, 3, hand);
    expect(rowProblem(v, [{ uid: 9, at: 0 }])).toBe("card #9 is not in your hand");
    expect(rowProblem(v, [{ uid: 1, at: 0 }, { uid: 1, at: 1 }])).toBe("card #1 is in the row twice");
    expect(rowProblem(v, [{ uid: 1, at: 2 }, { uid: 3, at: 0 }])).toBe("card #3 on block 1 is left of card #1, which ends on block 3: a row is laid left to right");
    expect(rowProblem(v, [{ uid: 2, at: 0 }, { uid: 3, at: 1 }])).toBe("card #2 on block 1 is 2 blocks wide, so it takes block 2 too");
    expect(rowProblem(v, [{ uid: 2, at: 0 }, { uid: 3, at: 0 }])).toBe("card #2 is already on block 1");
    expect(rowProblem(v, [{ uid: 1, at: 4 }])).toBe("the course has 4 blocks, so there is no block 5 for card #1");
    expect(rowProblem(v, [{ uid: 1, at: 0 }, { uid: 2, at: 1 }, { uid: 3, at: 3 }])).toBeNull();
  });

  it("refuses blocks under rime, the rightmost free ones through their turn", () => {
    const c = courseOf("fell", { rime: { n: 1, until: 2 } });
    const r = rulesOf("fell");
    expect(rowProblem(viewOf(freeBlocks(c, 2, r), faceOf(c), hand), [{ uid: 1, at: 3 }])).toBe("block 4 is not free");
    expect(rowProblem(viewOf(freeBlocks(c, 3, r), faceOf(c), hand), [{ uid: 1, at: 3 }])).toBeNull();
  });

  it("promise 19: a wall built on the meadow's fourth block: no Pick can be laid there, and the face is gone", () => {
    const c = courseOf("fell");
    const r = rulesOf("fell");
    work(c, [lay(5, "wall", 3)], fakeFight().port, r);
    const v = viewOf(freeBlocks(c, 2, r), faceOf(c), [inHand(1, "pick")]);
    expect(v.face).toBeNull();
    expect(rowProblem(v, [{ uid: 1, at: 3 }])).toBe("block 4 is not free");
    expect(grown(v, []).map((row) => row[0]!.at)).toEqual([0, 1, 2]);
  });
});

describe("how the turn search grows a row (X4 ask 2)", () => {
  it("from the empty row, every legal one-card row", () => {
    const v = viewOf(FREE4, 3, [inHand(1, "pick"), inHand(2, "mattock")]);
    expect(grown(v, []).map(payloadOf)).toEqual(["1@0", "1@1", "1@2", "1@3", "2@0", "2@1", "2@2"]);
  });

  it("lays one more card to the right of the last, skipping blocks allowed, every row legal", () => {
    const v = viewOf(FREE4, 3, [inHand(1, "pick"), inHand(2, "mattock"), inHand(3, "chisel")]);
    const row: Laid[] = [{ uid: 3, at: 1 }];
    const next = grown(v, row);
    expect(next.map(payloadOf)).toEqual(["3@1,1@2", "3@1,1@3", "3@1,2@2"]);
    for (const r of next) expect(rowProblem(v, r)).toBeNull();
    expect(grown(v, [{ uid: 2, at: 2 }])).toEqual([]);
  });

  it("two copies of one card at one tier grow one row; at two tiers, two", () => {
    const v = viewOf(FREE4, 3, [inHand(1, "pick"), inHand(2, "pick"), inHand(3, "pick", BLUESILVER)]);
    expect(grown(v, []).filter((r) => r[0]!.at === 0).map(payloadOf)).toEqual(["1@0", "3@0"]);
    // The copy not yet laid is the one laid next.
    expect(grown(v, [{ uid: 1, at: 0 }]).filter((r) => r[1]!.at === 1).map(payloadOf)).toEqual(["1@0,2@1", "1@0,3@1"]);
  });

  it("grows the whole space of rows the search can reach: every legal row, once", () => {
    const v = viewOf([true, false, true, true, true], null, [inHand(1, "pick"), inHand(2, "pick"), inHand(3, "mattock"), inHand(4, "swing")]);
    const all = new Set<string>([""]);
    let frontier: Laid[][] = grown(v, []);
    while (frontier.length > 0) {
      for (const r of frontier) {
        expect(all.has(payloadOf(r)), payloadOf(r)).toBe(false);
        all.add(payloadOf(r));
      }
      frontier = frontier.flatMap((r) => grown(v, r));
    }
    // Brute force: every arrangement of the hand's distinct kinds on the free blocks, left to right, with copies in hand order.
    let count = 0;
    const kinds = [[1, 2], [3], [4]] as const;
    const widths = [1, 2, 1];
    const rec = (from: number, used: number[]): void => {
      count++;
      for (let k = 0; k < kinds.length; k++) {
        if (used[k]! >= kinds[k]!.length) continue;
        for (let at = from; at + widths[k]! <= 5; at++) {
          if (![...Array(widths[k]).keys()].every((i) => v.free[at + i])) continue;
          const u = used.slice();
          u[k] = u[k]! + 1;
          rec(at + widths[k]!, u);
        }
      }
    };
    rec(0, [0, 0, 0]);
    expect(all.size).toBe(count);
  });

  it("a row that is not legal grows nothing", () => {
    const v = viewOf(FREE4, 3, [inHand(1, "pick"), inHand(2, "pick")]);
    expect(grown(v, [{ uid: 9, at: 0 }])).toEqual([]);
    expect(grownInto(v, [{ uid: 9, at: 0 }])).toEqual([]);
  });

  // LN100 (2026-12-11, the maintainer): the turn search grows a row by insertion, so a card that changes the cards to its
  // right (a Cairn, Read the Grain, Swing Through) is not pruned before the cards it lifts are laid.
  it("LN100: the search grows by laying one more card on any free block, before, between or after the cards laid, every row legal", () => {
    const v = viewOf(FREE4, 3, [inHand(1, "pick"), inHand(2, "mattock"), inHand(3, "chisel")]);
    const next = grownInto(v, [{ uid: 3, at: 1 }]);
    expect(next.map(payloadOf)).toEqual(["1@0,3@1", "3@1,1@2", "3@1,1@3", "3@1,2@2"]);
    for (const r of next) expect(rowProblem(v, r)).toBeNull();
    // Two copies of one card at one tier at one block grow one row.
    const twins = viewOf(FREE4, 3, [inHand(1, "pick"), inHand(2, "pick"), inHand(3, "chisel")]);
    expect(grownInto(twins, [{ uid: 3, at: 2 }]).map(payloadOf)).toEqual(["1@0,3@2", "1@1,3@2", "3@2,1@3"]);
  });
});

describe("the row's name", () => {
  it("names each card and its block from 1, or the empty course", () => {
    const names: Record<number, string> = { 1: "Pick", 3: "Chisel" };
    expect(rowName([{ uid: 1, at: 1 }, { uid: 3, at: 2 }], (u) => names[u]!)).toBe("Work: Pick on 2, Chisel on 3");
    expect(rowName([], () => "?")).toBe("Work, laying no card");
  });
});
