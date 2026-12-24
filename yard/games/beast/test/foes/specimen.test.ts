// The Lab Specimen (mechanics/cage/foes/specimen.ts): it never goes in third.

import { describe, expect, it } from "vitest";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const near: ThingPut = { key: "specimen", fright: 8 };

describe("the Lab Specimen", () => {
  it("a noise that scares four of them runs in two, and the other two wait at their nerve, more Fright on them panic", () => {
    const g = playIn(foeFight([near, near, near, near], ["hello", "surprise"], { bars: 20 }), 0);
    expect(inside(g)).toEqual([0, 1]);
    expect([2, 3].map((i) => lineOf(g, i).waits)).toEqual([true, true]);
    expect(viewOf(g).push).toBe(6 + lineOf(g, 0).panic + lineOf(g, 1).panic);
    const past = lineOf(g, 2).panic;
    const h = playIn(g, 1, 2);
    expect(inside(h)).toEqual([0, 1]);
    expect(lineOf(h, 2).panic).toBeGreaterThan(past);
  });

  it("once the door has shut on two, the next card of any kind runs the other two in", () => {
    const g = playIn(foeFight([near, near, near, near], ["hello", "duck"], { bars: 20 }), 0);
    const turn = asShown(g);
    expect(turn).toMatchObject({ does: "shut", heads: 2 });
    expect([inside(turn.after), lineOf(turn.after, 2).waits]).toEqual([[], undefined]);
    const dealt = { ...turn.after, hand: read(turn.after.s, turn.after.game).enc.piles.hand.map((c) => c.uid) };
    expect(inside(playIn(dealt, 0))).toEqual([2, 3]);
  });

  it("anything in there counts, and one more that isn't a Lab Specimen still goes in", () => {
    const two: ThingPut[] = [{ key: "security", in: true }, { key: "clerk", in: true }];
    const f = foeFight([near, ...two], ["surprise"]);
    expect(lineOf(f, 0).waits).toBe(true);
    expect(inside(playIn(f, 0, 0))).toEqual([1, 2]);
    expect(inside(playIn(foeFight(["specimen", ...two, { key: "clerk", fright: 11 }], ["surprise"]), 0, 3))).toEqual([1, 2, 3]);
    expect(inside(playIn(foeFight([near, { key: "security", in: true }], ["surprise"]), 0, 0))).toEqual([1, 0]);
  });
});
