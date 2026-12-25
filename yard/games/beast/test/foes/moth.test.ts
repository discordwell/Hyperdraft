// The D-Class (mechanics/cage/foes/moth.ts): whatever runs in, every loose moth flies in right behind it, and the last
// of them in slips out of a door he holds, where a room of the Yard had him at its door on Hard (none since 2026-12-24; the runs saved there still have him).

import { describe, expect, it } from "vitest";
import { cageEvents, cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { MOTH_SLIPS, asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));

describe("the D-Class", () => {
  it("nerve 8, push 4: one scared moth brings the other two with it, with the Fright they have and no panic, each a run-in", () => {
    const f = foeFight(["moth", { key: "moth", fright: 2 }, "moth"], ["surprise"], { bars: 11, room: MOTH_SLIPS });
    const g = playIn(f, 0, 1);
    expect(inside(g)).toEqual([1, 0, 2]);
    expect([0, 1, 2].map((i) => [lineOf(g, i).fright, lineOf(g, i).panic, lineOf(g, i).push])).toEqual([[1, 0, 4], [8, 0, 4], [1, 0, 4]]);
    expect(cageEvents(g.events).filter((e) => e.startsWith("ran"))).toHaveLength(3);
    expect(g.signs).toEqual([0, 2].map((i) => ({ foe: f.things[i], kind: "follows", on: { thing: f.things[i] } })));
    expect(g.said.map((x) => x.replace(/ \d+/, ""))).toEqual(["D-Class runs in right behind.", "D-Class runs in right behind."]);
    // One bar short of the three of them: held, the door shuts on two, and the last one in slips out of its gap.
    expect(viewOf(g)).toMatchObject({ push: 12, bars: 11, gap: f.things[2], door: { short: 1, hold: 2, slips: [f.things[2]] } });
    const held = asShown(g, "hold");
    expect([held.heads, inside(held.after), lineOf(held.after, 2).fright]).toEqual([2, [], 1]);
  });

  it("slips out of a door he holds, at half its nerve, and the rest stay in there; with bars enough it is shut in", () => {
    const f = foeFight([{ key: "moth", in: true }, { key: "chair", in: true }, "monitor"], ["put_up_bars"], { bars: 6, room: MOTH_SLIPS });
    expect(viewOf(f).door).toMatchObject({ short: 1, hold: 2, slips: [f.things[0]] });
    const held = asShown(f, "hold");
    expect(held).toMatchObject({ does: "shut", heads: 1 });
    expect(held.said).toContain("D-Class slips out between the bars as the door shuts.");
    expect([inside(held.after), lineOf(held.after, 0).fright]).toEqual([[], 4]);
    const shut = playIn(f, 0);
    expect(viewOf(shut).door).toMatchObject({ press: "shut", heads: 2 });
    expect(viewOf(shut).door.slips).toBeUndefined();
    expect(asShown(shut)).toMatchObject({ does: "shut", heads: 2 });
  });

  it("alone in there, leaves nobody for a door he holds, so he may not hold it; once it has got out twice it stays in", () => {
    const f = foeFight([{ key: "moth", in: true }, "monitor"], [], { bars: 3, room: MOTH_SLIPS });
    expect(viewOf(f)).toMatchObject({ gap: f.things[0], door: { short: 1, hold: null, keepsNobody: true } });
    const worn = foeFight([{ key: "moth", in: true }, "monitor"], [], { bars: 3, room: MOTH_SLIPS, before: (es, c) => void (c.gotOut = { [String(es.enc.enemies[0]!.uid)]: 2 }) });
    expect(viewOf(worn).gap).toBeUndefined();
    expect(viewOf(worn).door).toMatchObject({ short: 1, hold: 2 });
  });

  it("slips no door in any other room, and says so nowhere there", () => {
    const f = foeFight([{ key: "moth", in: true }, { key: "chair", in: true }, "monitor"], ["put_up_bars"], { bars: 6 });
    expect([viewOf(f).gap, viewOf(f).door.slips]).toEqual([undefined, undefined]);
    expect(asShown(f, "hold")).toMatchObject({ does: "shut", heads: 2 });
    const says = (room?: string) => viewOf(foeFight(["moth", "monitor"], [], room === undefined ? {} : { room })).things[0]!.foe!.says;
    expect(says()).not.toContain("slips");
    expect(says(MOTH_SLIPS)).toContain("The last D-Class in slips out of a door you hold.");
  });

  it("goes in behind anything else, from in front of it and from behind", () => {
    const f = foeFight(["moth", { key: "monitor", fright: 30 }, "moth"], ["surprise"]);
    expect(inside(playIn(f, 0, 1))).toEqual([1, 0, 2]);
  });

  it("stays out while nothing has run in, and one that Fox Shield hold stays until the hands run in", () => {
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
