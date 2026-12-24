// The Night Guard (mechanics/cage/foes/guard.ts): he cuts bars each time something else runs into the cage.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const at = (key: string, fright: number): ThingPut => ({ key, fright });
/** The Hall Monitor past its nerve, which is more on Hard: the next noise runs it in. */
const READY = at("monitor", 40);
const barsOf = (f: FoeFight): number => viewOf(f).bars;

describe("the Night Guard", () => {
  it("nerve 14, push 5, Baton 6 and then Throw the Net 9, which cuts nothing", () => {
    const f = foeFight(["guard"], [], { bars: 6 });
    expect([lineOf(f, 0), moveOf(f, 0)]).toMatchObject([{ nerve: 14, push: 5 }, "Baton 6"]);
    const next = asShown(f).after;
    expect(moveOf(next, 0)).toBe("Throw the Net 9");
    expect([asShown(next).lost, barsOf(asShown(next).after)]).toEqual([9, 6]);
  });

  it.each([[false, 2], [true, 3]] as const)("cuts 2 bars at once as something runs in, 3 on Hard, and bars put up after it stand (hard %s)", (hard, cut) => {
    const f = foeFight(["guard", READY], ["surprise", "put_up_bars"], { hard, bars: 10 });
    const g = playIn(f, 0, 1);
    expect(barsOf(g)).toBe(10 - cut);
    expect(g.signs).toEqual([{ foe: f.things[0], kind: "cutsBars", on: { bars: cut }, n: cut }]);
    expect(g.said[0]).toMatch(new RegExp(`^Night Guard.* cuts ${cut} bars off the cage\\.$`));
    expect(barsOf(playIn(g, 1))).toBe(10 - cut + 6);
  });

  it("three of them scared in by one card cost 6, 3 and nothing on Hard", () => {
    const f = foeFight([at("guard", 13), at("guard", 13), at("guard", 13)], ["hello"], { hard: true, bars: 10 });
    const g = playIn(f, 0);
    expect(g.signs.map((x) => [f.things.indexOf(x.foe), x.n])).toEqual([[1, 3], [2, 3], [2, 3]]);
    expect([cageIn(g.s, g.game).inCage.length, barsOf(g)]).toEqual([3, 1]);
  });

  it("cuts for the thing that ran in and for the moth right behind it, and none for the moth that follows him", () => {
    const him = playIn(foeFight([at("guard", 10), "moth"], ["surprise"], { hard: true, bars: 9 }), 0, 0);
    expect([cageIn(him.s, him.game).inCage.length, barsOf(him)]).toEqual([2, 9]);
    const moth = playIn(foeFight(["guard", READY, "moth"], ["surprise"], { hard: true, bars: 9 }), 0, 1);
    expect([cageIn(moth.s, moth.game).inCage.length, barsOf(moth)]).toEqual([2, 3]);
  });

  it("takes what bars there are, and with none up he cuts nothing and says nothing", () => {
    const scared = (bars: number) => playIn(foeFight(["guard", READY], ["surprise"], { hard: true, bars }), 0, 1);
    expect([barsOf(scared(2)), scared(2).signs.map((x) => x.n)]).toEqual([0, [2]]);
    expect([barsOf(scared(0)), scared(0).signs]).toEqual([0, []]);
  });

  it("bars that Steel Bars has welded stay, and a prize does not stop his cut", () => {
    const steel = playIn(foeFight(["guard", READY], ["steel_bars"], { bars: 9 }), 0);
    expect([cageIn(steel.s, steel.game).inCage.length, barsOf(steel), steel.signs]).toEqual([1, 15, []]);
    const prized = foeFight(["guard", READY], ["surprise"], { bars: 9, before: (es, c) => void c.prized.push(es.enc.enemies[0]!.uid) });
    expect(barsOf(playIn(prized, 0, 1))).toBe(7);
  });
});
