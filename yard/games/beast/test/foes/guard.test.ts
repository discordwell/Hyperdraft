// The Night Guard (mechanics/cage/foes/guard.ts): his hand is on the cage's door, so he shuts it after each card that
// leaves anything in the cage, and with too few bars up whatever is in there walks straight out.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const at = (key: string, fright: number): ThingPut => ({ key, fright });
/** The Clerk pushes 4, and the next noise runs it in with no panic but its own: Surprise! aimed at it lands 6 on the 1 it has left. */
const CLERK = 9;
const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const cells = (f: FoeFight): readonly string[][] => cageIn(f.s, f.game).cells.map((c) => [...c.kinds]);

describe("the Night Guard", () => {
  it("nerve 14, push 5, Baton 6 and then Throw the Net 9", () => {
    const f = foeFight(["guard"], [], { bars: 6 });
    expect([lineOf(f, 0), moveOf(f, 0)]).toMatchObject([{ nerve: 14, push: 5 }, "Baton 6"]);
    const next = asShown(f).after;
    expect(moveOf(next, 0)).toBe("Throw the Net 9");
    expect([asShown(next).lost, viewOf(asShown(next).after).bars]).toEqual([9, 6]);
  });

  it.each([false, true])("shuts the door as soon as a card that runs something in is done, and the cell takes the bars (hard %s)", (hard) => {
    const g = playIn(foeFight(["guard", at("clerk", CLERK), "monitor"], ["surprise"], { hard, bars: 30 }), 0, 1);
    expect([cells(g), inside(g), viewOf(g).bars]).toEqual([[["beast_a2_clerk"]], [], 0]);
    expect([g.signs, g.said]).toEqual([[{ foe: g.things[0], kind: "shutsDoor", on: { bars: 30 } }], ["Night Guard shuts the cage's door."]]);
  });

  it("with too few bars up everything in there walks straight out, loose at half its nerve, and the bars stay", () => {
    const g = playIn(foeFight(["guard", at("clerk", CLERK), "monitor"], ["surprise"], { bars: 2 }), 0, 1);
    const short = g.signs[0]!.n!;
    expect(short).toBeGreaterThan(0);
    expect(g.signs).toEqual([{ foe: g.things[0], kind: "walksOut", on: { thing: g.things[1] }, n: short }]);
    expect(g.said).toEqual([`Night Guard shuts the door ${short} ${short === 1 ? "bar" : "bars"} short, and Clerk walks straight out.`]);
    expect([cells(g), inside(g), viewOf(g).bars]).toEqual([[], [], 2]);
    expect(lineOf(g, 1)).toMatchObject({ inCage: false, panic: 0, out: 0, fright: Math.floor(lineOf(g, 1).nerve / 2) });
  });

  it("the bars the card itself puts up count, and all it runs in are behind one door", () => {
    const steel = playIn(foeFight(["guard", at("clerk", 40)], ["steel_bars"], { bars: 40 }), 0);
    expect(cells(steel)).toEqual([["beast_a2_clerk"]]);
    const two = playIn(foeFight(["guard", at("clerk", CLERK), at("clerk", CLERK)], ["hello"], { bars: 30 }), 0);
    expect(cells(two)).toEqual([["beast_a2_clerk", "beast_a2_clerk"]]);
  });

  it("one guard shuts another in, nobody shuts the door on the last of them, and one in the cage shuts nothing", () => {
    const two = playIn(foeFight([at("guard", 13), "guard"], ["surprise"], { bars: 30 }), 0, 0);
    expect(cells(two)).toEqual([["beast_guard"]]);
    const last = playIn(foeFight([at("guard", 13), "monitor"], ["surprise"], { bars: 30 }), 0, 0);
    expect([cells(last), inside(last), last.signs]).toEqual([[], [0], []]);
    const caught = playIn(foeFight([{ key: "guard", in: true }, at("clerk", CLERK), "monitor"], ["surprise"], { bars: 30 }), 0, 1);
    expect([cells(caught), inside(caught), caught.signs]).toEqual([[], [0, 1], []]);
  });

  it("two of them shut it once, and a thing that has walked out twice stays in", () => {
    const f = foeFight(["guard", "guard", at("clerk", CLERK)], ["surprise"], { bars: 30 });
    expect(playIn(f, 0, 2).signs).toHaveLength(1);
    const worn = foeFight(["guard", at("clerk", CLERK)], ["surprise", "put_up_bars", "put_up_bars", "put_up_bars"], { before: (es, c) => void (c.gotOut = { [String(es.enc.enemies[1]!.uid)]: 2 }) });
    const g = playIn(worn, 0, 1);
    expect([inside(g), g.signs]).toEqual([[1], []]);
    // It is still behind his door: as the bars go up he shuts it.
    const shut = playIn(playIn(playIn(g, 1), 2), 3);
    expect(cells(shut)).toEqual([["beast_a2_clerk"]]);
  });

  it("asleep in a room one hand long he has his hand on nothing, and once a card has woken him he has", () => {
    const f = foeFight(["guard", at("clerk", CLERK), at("clerk", CLERK)], ["surprise", "surprise", "surprise"], { bars: 40, before: (_es, c) => void (c.oneHand = { woken: [], trophies: [] }) });
    const slept = playIn(f, 0, 1);
    expect([inside(slept), slept.signs]).toEqual([[1], []]);
    const woken = playIn(slept, 1, 0);
    expect([cells(woken), woken.signs.map((s) => s.kind)]).toEqual([[["beast_a2_clerk"]], ["shutsDoor"]]);
  });
});
