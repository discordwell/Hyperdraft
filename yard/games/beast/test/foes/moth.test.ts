// The Hall Moth (mechanics/cage/foes/moth.ts): whatever runs in, every loose moth flies in right behind it.

import { describe, expect, it } from "vitest";
import { cageEvents, cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));

describe("the Hall Moth", () => {
  it("nerve 8, push 4: one scared moth brings the other two with it, with the Fright they have and no panic, each a run-in", () => {
    const f = foeFight(["moth", { key: "moth", fright: 2 }, "moth"], ["surprise"], { bars: 11 });
    const g = playIn(f, 0, 1);
    expect(inside(g)).toEqual([1, 0, 2]);
    expect([0, 1, 2].map((i) => [lineOf(g, i).fright, lineOf(g, i).panic, lineOf(g, i).push])).toEqual([[1, 0, 4], [8, 0, 4], [1, 0, 4]]);
    expect(cageEvents(g.events).filter((e) => e.startsWith("ran"))).toHaveLength(3);
    expect(g.signs).toEqual([0, 2].map((i) => ({ foe: f.things[i], kind: "follows", on: { thing: f.things[i] } })));
    expect(g.said.map((x) => x.replace(/ \d+/, ""))).toEqual(["Hall Moth flies in right behind.", "Hall Moth flies in right behind."]);
    // One bar short of the three of them, he may hold the door and nothing shuts by itself.
    expect(viewOf(g)).toMatchObject({ push: 12, bars: 11, door: { short: 1 } });
    expect(asShown(g, "hold")).toMatchObject({ does: "shut", heads: 3 });
  });

  it("goes in behind anything else, from in front of it and from behind", () => {
    const f = foeFight(["moth", { key: "monitor", fright: 30 }, "moth"], ["surprise"]);
    expect(inside(playIn(f, 0, 1))).toEqual([1, 0, 2]);
  });

  it("stays out while nothing has run in, and one that Drain Hands hold stays until the hands run in", () => {
    const f = foeFight([{ key: "hands", fright: 3 }, "moth", { key: "monitor", fright: 30 }], ["surprise", "surprise"]);
    expect(inside(f)).toEqual([]);
    const g = playIn(f, 0, 2);
    expect([inside(g), lineOf(g, 1).waits]).toEqual([[2], true]);
    expect(inside(playIn(g, 1, 0))).toEqual([2, 0, 1]);
  });

  it("each of the three gives Everybody Back In its Fright", () => {
    const f = foeFight([{ key: "moth", fright: 2 }, "moth", "moth", "monitor"], ["surprise"], { before: (_es, c) => void (c.powers.echo = 33) });
    // The card's noise is 1, and a third of each moth's nerve of 8 is 2.
    expect(lineOf(playIn(f, 0, 0), 3).fright).toBe(1 + 3 * 2);
  });
});
