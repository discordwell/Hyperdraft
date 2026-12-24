// The One from the Vents (mechanics/cage/foes/vents.ts): a turn's first two cards reach it, and the rest miss it whole.

import { describe, expect, it } from "vitest";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

describe("the One from the Vents", () => {
  it("the turn's third card and every one after it miss it, whatever the first two were, and reach the others", () => {
    const f = foeFight(["vents", "masked"], ["surprise", "put_up_bars", "surprise", "encore"], { bars: 0 });
    const two = playIn(playIn(f, 0, 0), 1);
    expect([lineOf(two, 0).fright, two.signs]).toEqual([lineOf(playIn(f, 0, 0), 0).fright, []]);
    const three = playIn(two, 2, 0);
    const four = playIn(three, 3);
    expect([lineOf(three, 0).fright, lineOf(four, 0).fright]).toEqual([lineOf(two, 0).fright, lineOf(two, 0).fright]);
    expect(lineOf(four, 1).fright).toBeGreaterThan(lineOf(three, 1).fright);
    expect([three, four].map((g) => g.signs.map((s) => s.kind))).toEqual([["misses"], ["misses"]]);
  });

  it("the card that misses it still puts up its bars", () => {
    const f = foeFight(["vents"], ["duck", "duck", "put_up_bars"]);
    const before = playIn(playIn(f, 0), 1);
    expect(viewOf(playIn(before, 2)).bars).toBeGreaterThan(viewOf(before).bars);
  });

  it("the count starts again with the next turn", () => {
    const f = foeFight(["vents"], ["duck", "duck", "surprise"], { pile: Array.from({ length: 10 }, () => "surprise" as const) });
    const full = playIn(playIn(f, 0), 1);
    expect([lineOf(f, 0).foe?.misses, lineOf(full, 0).foe?.misses]).toEqual([undefined, true]);
    const { after } = asShown(full);
    expect(lineOf(after, 0).foe?.misses).toBeUndefined();
    const dealt = { ...after, hand: read(after.s, after.game).enc.piles.hand.map((c) => c.uid) };
    expect(lineOf(playIn(dealt, 0, 0), 0).fright).toBeGreaterThan(0);
  });

  it("says how many more cards find it: two, one, none, and two again", () => {
    const f = foeFight(["vents"], ["duck", "surprise", "duck"]);
    const [one, two] = [playIn(f, 0), playIn(playIn(f, 0), 1, 0)];
    expect([f, one, two, playIn(two, 2), asShown(two).after].map((g) => lineOf(g, 0).foe?.finds)).toEqual([2, 1, 0, 0, 2]);
  });

  it("in the cage the third card's noise gives it no panic", () => {
    const f = foeFight([{ key: "vents", fright: 36 }, "masked"], ["surprise", "duck", "encore"]);
    const inside = playIn(playIn(f, 0, 0), 1);
    expect(cageIn(inside.s, inside.game).inCage).toEqual([f.things[0]]);
    expect(viewOf(playIn(inside, 2)).push).toBe(viewOf(inside).push);
  });
});
