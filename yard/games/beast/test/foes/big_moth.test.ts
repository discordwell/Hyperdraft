// The Floodlight Moth (mechanics/cage/foes/big_moth.ts): its push is on the bars from outside too.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const leaning = (f: FoeFight): number[] => f.things.flatMap((_, i) => (lineOf(f, i).leans === true ? [i] : []));

describe("the Floodlight Moth", () => {
  it("pushes nothing while the cage is empty, and 10 each from outside once something is in it", () => {
    const empty = foeFight(["big_moth", "big_moth", "clerk"]);
    expect([viewOf(empty).push, leaning(empty)]).toEqual([0, []]);
    expect(asShown(empty).does).toBe("none");
    const f = foeFight(["big_moth", "big_moth", { key: "clerk", in: true }]);
    expect([viewOf(f).push, leaning(f)]).toEqual([4 + 20, [0, 1]]);
  });

  it("in the cage it pushes the same 10, once", () => {
    const f = foeFight(["big_moth", { key: "big_moth", in: true }, { key: "clerk", in: true }]);
    expect([viewOf(f).push, leaning(f)]).toEqual([4 + 20, [0]]);
    expect(viewOf(foeFight([{ key: "big_moth", in: true }, { key: "big_moth", in: true }, { key: "clerk", in: true }])).push).toBe(4 + 20);
  });

  it("running one in changes nothing at the bars but its panic, and its cell holds it", () => {
    const f = foeFight([{ key: "big_moth", fright: 17 }, { key: "clerk", in: true }, "security"], ["surprise"], { bars: 14 });
    expect([viewOf(f).push, viewOf(f).door.press]).toEqual([14, "shut"]);
    const g = playIn(f, 0, 0);
    expect(lineOf(g, 0)).toMatchObject({ inCage: true, panic: 0 });
    // The noise of the card is the Clerk's panic.
    expect(viewOf(g).push).toBe(14 + lineOf(g, 1).panic);
    const turn = asShown(foeFight([{ key: "big_moth", in: true }, { key: "clerk", in: true }, "security"], [], { bars: 14 }));
    expect([turn.does, turn.heads]).toEqual(["shut", 2]);
  });

  it("the door is judged with it, and a door that shuts leaves it loose", () => {
    const row = ["big_moth", { key: "clerk", in: true }] as const;
    expect(asShown(foeFight(row, [], { bars: 13 }))).toMatchObject({ does: "burst", heads: 1 });
    const shut = asShown(foeFight(row, [], { bars: 14 }));
    expect([shut.does, shut.heads]).toEqual(["shut", 1]);
    expect([cageIn(shut.after.s, shut.after.game).bars, lineOf(shut.after, 0).inCage, viewOf(shut.after).push]).toEqual([0, false, 0]);
  });

  it("holding the door costs what it is short with the moth counted", () => {
    const held = asShown(foeFight(["big_moth", { key: "clerk", in: true }], [], { bars: 12 }), "hold");
    const not = asShown(foeFight(["big_moth", { key: "clerk", in: true }], [], { bars: 14 }));
    expect(held.does).toBe("shut");
    expect(held.lost).toBeGreaterThan(not.lost);
  });
});
