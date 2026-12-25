// The Fieldstone (mechanics/course/foes/pebble.ts; 2026-12-22, the foes' round): each turn played as it was shown, with
// the design's own numbers.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { courseIn } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn, stateOfFoe } from "./helpers/foe-fight.ts";

const ROLL: FoePut = { key: "pebble", move: "Roll" };
const meadow = (foes: readonly FoePut[], row: Row) => foeFight(foes, row, { meadow: true });
/** What stands after the turn: each thing's block, from 1, and its health. */
const stands = (s: Parameters<typeof courseIn>[0]) => courseIn(s, game).built.map((b) => [b.at + 1, b.health]);

describe("Fieldstone", () => {
  it("rolls down the last block: a wall there loses 9 and stops it, any other thing is thrown down, and past all else it hits for 9", () => {
    const wall = asShown(meadow([ROLL], [null, null, null, "wall"]));
    expect([wall.lost, stands(wall.next), wall.said]).toEqual([0, [[4, 1]], ["Fieldstone rolls into Drystone Wall for 9."]]);
    const cairn = asShown(meadow([ROLL], [null, null, null, "cairn"]));
    expect([cairn.lost, stands(cairn.next), cairn.said[1]]).toEqual([0, [], "Fieldstone throws down Cairn."]);
    // A wall elsewhere is passed, and a card that was only laid stops nothing.
    const past = asShown(meadow([ROLL], [null, null, "wall", "chisel"]));
    expect([past.lost, stands(past.next), past.said]).toEqual([9, [[3, 10]], ["Fieldstone rolls down block 4 at you for 9."]]);
  });

  it("a wall too weak to hold it still ends the Roll, and Guard meets only a Roll that comes for her", () => {
    // The rock grew by 9 before it rolls: 18 against a wall of 10.
    const grown = foeFight([ROLL], ["brace", null, null, "wall"], { meadow: true, before: (es) => void (es.enc.enemies[0]!.statuses = { rise: 9 } as never) });
    const turn = asShown(grown);
    expect([turn.lost, stands(turn.next), turn.said[0]]).toEqual([0, [], "Fieldstone rolls into Drystone Wall for 18."]);
    expect(asShown(meadow([ROLL], ["brace"])).lost).toBe(3);
  });

  it("two rocks face the last two blocks, and each mark goes a block nearer after its Roll, from block 1 back to the last; Settle leaves it", () => {
    const f = meadow([ROLL, ROLL], [null]);
    const at = (s: typeof f.s) => f.foes.map((uid) => stateOfFoe(s, uid)?.at! + 1);
    expect(at(f.s)).toEqual([4, 3]);
    const one = asShown(f);
    expect([one.lost, at(one.next)]).toEqual([18, [3, 2]]);
    const two = asShown(nextTurn(f, one.next, [null]));
    expect(at(two.next)).toEqual([2, 1]);
    const settled = asShown(nextTurn(f, two.next, [null]));
    expect([settled.lost, settled.signs, at(settled.next)]).toEqual([0, [], [2, 1]]);
    const again = asShown(nextTurn(f, settled.next, [null]));
    // Rise 1 is on each of them by now.
    expect([again.lost, at(again.next)]).toEqual([20, [1, 4]]);
  });

  it("a wall it rolls into gains what it would have lost, with Is That All? laid", () => {
    const t = asShown(meadow([ROLL], ["isthatall", null, null, "wall"]));
    expect([t.lost, stands(t.next)]).toEqual([0, [[4, 10 + 9]]]);
  });

  it("one that has lost its move rolls nowhere", () => {
    const t = asShown(meadow([{ ...ROLL, stilled: true }], [null, null, null, "cairn"]));
    expect([t.lost, t.signs, stands(t.next).length]).toEqual([0, [], 1]);
  });
});
