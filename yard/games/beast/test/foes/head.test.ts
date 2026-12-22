// The Head of the Table (mechanics/cage/foes/head.ts): everyone else waits until it runs in, and who is ready goes with it.

import { describe, expect, it } from "vitest";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { cageEvents, cageIn, endTurn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const at = (key: string, fright: number): ThingPut => ({ key, fright });

describe("the Head of the Table", () => {
  it("nerve 24, push 9: while it is loose a Clerk past its nerve waits, more Fright on it is panic, and it hits", () => {
    const f = foeFight(["head", at("clerk", 11)], ["surprise", "surprise"]);
    expect(lineOf(f, 0)).toMatchObject({ nerve: 24, push: 9 });
    const g = playIn(playIn(f, 0, 1), 1, 1);
    expect([inside(g), lineOf(g, 1)]).toMatchObject([[], { waits: true, fright: 23, panic: 11 }]);
    expect(lineOf(g, 0).waits).toBeUndefined();
    // Any Other Business hits nothing, and the Clerk's two cuts of 3 land.
    expect(asShown(g).lost).toBe(6);
  });

  it("as it runs in, everyone at their nerve goes with it on the same card, front to back, and the rest stay loose", () => {
    const f = foeFight([at("clerk", 12), at("head", 20), at("specimen", 3), at("clerk", 14)], ["surprise"]);
    expect(inside(f)).toEqual([]);
    const g = playIn(f, 0, 1);
    expect(inside(g)).toEqual([1, 0, 3]);
    expect(cageEvents(g.events).filter((e) => e.startsWith("ran"))).toHaveLength(3);
    expect([0, 1, 3].map((i) => lineOf(g, i).panic)).toEqual([1, 2, 3]);
    expect(viewOf(g).push).toBe(9 + 4 + 4 + 6);
    expect(lineOf(g, 2).waits).toBeUndefined();
  });

  it("the ones who go with it take none of Everybody Back In's Fright from it, and those still loose do", () => {
    const f = foeFight([at("clerk", 12), at("head", 20), "security"], ["surprise"], { before: (_es, c) => void (c.powers.echo = 33) });
    const g = playIn(f, 0, 1);
    expect([inside(g), lineOf(g, 0).panic, lineOf(g, 2).fright]).toEqual([[1, 0], 1, 1 + 8 + 4]);
  });

  it("a loud card panics the ones who wait", () => {
    const f = foeFight(["head", at("clerk", 12), at("clerk", 12)], ["hello"]);
    const g = playIn(f, 0);
    const loud = lineOf(g, 0).fright;
    expect(loud).toBeGreaterThan(0);
    expect([inside(g), lineOf(g, 1).panic, lineOf(g, 2).panic]).toEqual([[], loud, loud]);
  });

  it("the Clerk it calls in waits too", () => {
    const s = encounterState(game, { caseId: pieceCaseId({ key: "a2_meeting" }), difficulty: "regular", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1);
    const after = { game, s: endTurn(s, "press", game).state, things: [], hand: [] };
    expect(viewOf(after).things.map((x) => x.waits === true)).toEqual([false, true, true]);
  });

  it("the design's own turn: the Clerks to the edge, then the Head, and all three are in at once behind one door", () => {
    const f = foeFight([at("head", 12), at("clerk", 7), "clerk"], ["jump_scare", ["surprise", 1]], { bars: 22 });
    const g = playIn(f, 0, 2);
    expect([inside(g), lineOf(g, 1).waits, lineOf(g, 2).waits]).toEqual([[], true, true]);
    const h = playIn(g, 1, 0);
    expect([inside(h), viewOf(h).push]).toEqual([[0, 1, 2], 20]);
    expect(asShown(h)).toMatchObject({ does: "shut", heads: 3 });
  });

  it("once it is in, whoever reaches their nerve runs in, and once it is out again they wait again", () => {
    const f = foeFight([{ key: "head", in: true }, at("clerk", 11)], ["surprise", "duck"]);
    const g = playIn(f, 0, 1);
    expect(inside(g)).toEqual([0, 1]);
    const out = asShown(g).after;
    expect([inside(out), lineOf(out, 1).waits]).toEqual([[], true]);
  });
});
