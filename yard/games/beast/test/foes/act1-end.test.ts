// Act 1's things that ask about the end of his turn (mechanics/cage/foes: twin, tapper, old_wing, third_chair; 2026-12-22).

import { describe, expect, it } from "vitest";
import type { CageView } from "../../mechanics/cage/words.ts";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const bars = (f: FoeFight): number => cageIn(f.s, f.game).bars;
const counted = (f: FoeFight): CageView["counted"] => viewOf(f).counted;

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

describe("the Thing in the Old Wing", () => {
  it("nerve 24, push 8: bars put up this turn do not hold it, and they do the turn after", () => {
    const f = foeFight([{ key: "old_wing", fright: 20 }], ["put_up_bars", "put_up_bars", "surprise"], { bars: 6 });
    expect(lineOf(f, 0)).toMatchObject({ nerve: 24, push: 8 });
    expect(counted(f)).toBeUndefined();
    const g = playIn(playIn(f, 0), 1);
    expect(counted(g)).toEqual({ bars: 6, by: "The Thing in the Old Wing", inside: false });
    const h = playIn(g, 2, 0);
    expect([counted(h), viewOf(h)]).toMatchObject([{ bars: 6, inside: true }, { bars: 18, push: 10, door: { short: 4, press: "burst", hold: 8 } }]);
    expect(asShown(h)).toMatchObject({ does: "burst" });
    // Every bar goes with the cell of a door he holds.
    const held = asShown(h, "hold");
    expect([held.heads, held.lost]).toEqual([1, 8]);
    const day = asShown(g).after;
    expect([bars(day), counted(day)]).toEqual([18, undefined]);
  });

  it("where fewer stand than did as the turn began, those that stand count", () => {
    // Slam the Door shuts the moth in, which takes the 12, and runs it in; then 6 stand.
    const f = foeFight([{ key: "old_wing", fright: 17 }, { key: "moth", in: true }], ["slam", "put_up_bars"], { bars: 12 });
    const g = playIn(playIn(f, 0, null), 1);
    expect([inside(g).length, bars(g), viewOf(g).door.short]).toEqual([1, 6, 2]);
  });

  it("with it loose, every bar counts for whoever is in the cage", () => {
    const f = foeFight(["old_wing", { key: "moth", in: true }], ["put_up_bars"], { bars: 0 });
    const g = playIn(f, 0);
    expect(viewOf(g).door).toMatchObject({ short: 0, press: "shut" });
  });
});

describe("the Third Chair", () => {
  for (const hard of [false, true]) {
    const n = hard ? 8 : 5;
    it(`rams him for ${n} at once as a door shuts without it, on ${hard ? "Hard" : "Regular"}, Cornered or Starstruck or not`, () => {
      const f = foeFight(["third_chair", { key: "moth", in: true }], ["duck"], { bars: 4, hard });
      const night = asShown(f);
      expect(night.signs).toEqual([{ foe: f.things[0], kind: "rams", on: { thing: f.things[0] }, n }]);
      // Wheel Round is 4 twice.
      expect(night.lost).toBe(n + 8);
      expect(asShown(playIn(f, 0)).lost).toBe(n + 8 - 5);
    });
  }

  it("rams for a door he held and for A Hundred Days, and not from inside the cage nor with no door", () => {
    const f = foeFight(["third_chair", { key: "moth", in: true }], ["hundred_days"], { bars: 0 });
    expect(asShown(f, "hold").signs.map((s) => s.kind)).toEqual(["rams"]);
    const g = playIn(f, 0);
    expect([g.signs.map((s) => s.kind), f.s.run.hp - g.s.run.hp]).toEqual([["rams"], 5]);
    expect(asShown(g).signs).toEqual([]);
    const both = foeFight([{ key: "third_chair", in: true }, { key: "moth", in: true }], [], { bars: 9 });
    expect(asShown(both)).toMatchObject({ does: "shut", heads: 2, signs: [] });
  });

  it("no ram for a door that shuts nobody in", () => {
    const f = foeFight(["third_chair", { key: "twin", in: true }, "twin"], [], { bars: 7 });
    expect(asShown(f).signs.map((s) => s.kind)).toEqual(["stepsOut"]);
  });
});
