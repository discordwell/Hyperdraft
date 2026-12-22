// Act 1's things that ask about the end of his turn (mechanics/cage/foes: twin, tapper; 2026-12-22).

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const bars = (f: FoeFight): number => cageIn(f.s, f.game).bars;

describe("the Same Thing", () => {
  it("nerve 18, push 7: alone in the cage, it steps back out as the door shuts, and the bars are gone", () => {
    const f = foeFight([{ key: "twin", in: true }, { key: "twin", fright: 4 }], ["duck"], { bars: 7 });
    expect(lineOf(f, 0)).toMatchObject({ nerve: 18, push: 7, cls: "keter" });
    const night = asShown(f);
    expect(night).toMatchObject({ does: "shut", heads: 0 });
    expect(night.signs.filter((s) => s.kind === "stepsOut")).toEqual([{ foe: f.things[0], kind: "stepsOut", on: { thing: f.things[0] } }]);
    expect([inside(night.after), bars(night.after), lineOf(night.after, 0)]).toMatchObject([[], 0, { fright: 9, panic: 0 }]);
  });

  it("with both in the cage both stay in", () => {
    const f = foeFight([{ key: "twin", in: true }, { key: "twin", in: true }], ["duck"], { bars: 14 });
    expect(asShown(f)).toMatchObject({ does: "shut", heads: 2 });
  });

  it("steps out of a door he holds, and what is in there with it is shut in", () => {
    const f = foeFight([{ key: "twin", in: true }, "twin", { key: "moth", in: true }], ["duck"], { bars: 4 });
    const night = asShown(f, "hold");
    expect(night.heads).toBe(1);
    expect(lineOf(night.after, 0).inCage).toBe(false);
  });

  it("A Hundred Days holds one, and the last one then stays in like anything else", () => {
    const f = foeFight([{ key: "twin", in: true }, { key: "twin", fright: 12 }], ["hundred_days", "surprise"], { bars: 7 });
    const g = playIn(playIn(f, 0), 1, 1);
    expect(inside(g)).toEqual([1]);
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 1 });
  });

  it("steps back out twice in a fight at most", () => {
    const f = foeFight([{ key: "twin", in: true }, "twin"], ["duck"], { bars: 7, before: (_es, c) => void (c.gotOut = { [String(c.inCage[0])]: 2 }) });
    expect(asShown(f)).toMatchObject({ does: "shut", heads: 1 });
  });
});

describe("the Thing in the Wall", () => {
  it("nerve 36, push 10: a turn without a sound, and it walks into the cage with the Fright it has", () => {
    const f = foeFight([{ key: "tapper", fright: 5 }], ["duck", "put_up_bars"], { bars: 6 });
    expect(lineOf(f, 0)).toMatchObject({ nerve: 36, push: 10 });
    const g = playIn(playIn(f, 0), 1);
    const night = asShown(g);
    expect(night.signs).toEqual([{ foe: f.things[0], kind: "walksIn", on: { thing: f.things[0] } }]);
    expect(night).toMatchObject({ does: "shut", heads: 1, lost: 0 });
  });

  it("short of bars, a silent turn bursts the cage or is held", () => {
    const f = foeFight(["tapper"], ["duck"], { bars: 6 });
    expect(asShown(f)).toMatchObject({ does: "burst" });
    expect(asShown(f, "hold")).toMatchObject({ heads: 1, lost: 2 * 4 });
  });

  it("one Loud card, and it stays where it is", () => {
    const f = foeFight(["tapper"], ["hello"], { bars: 10 });
    const night = asShown(playIn(f, 0));
    expect([night.signs, inside(night.after), bars(night.after)]).toEqual([[], [], 10]);
  });
});
