// Act 1's things that ask about the end of his turn (mechanics/cage/foes: twin, tapper, old_wing, third_chair; 2026-12-22).

import { describe, expect, it } from "vitest";
import { HARD_PUSH } from "../../content/hard.ts";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const bars = (f: FoeFight): number => cageIn(f.s, f.game).bars;

describe("SCP-303", () => {
  it("alone in the cage while somebody is loose, it steps back out as the door shuts, and the bars are gone", () => {
    const f = foeFight([{ key: "twin", in: true }, { key: "moth", fright: 4 }], ["duck"], { bars: 7 });
    const night = asShown(f);
    expect(night).toMatchObject({ does: "shut", heads: 0 });
    expect(night.signs.filter((s) => s.kind === "stepsOut")).toEqual([{ foe: f.things[0], kind: "stepsOut", on: { thing: f.things[0] } }]);
    expect([inside(night.after), bars(night.after), lineOf(night.after, 0)]).toMatchObject([[], 0, { fright: 9, panic: 0 }]);
  });

  it("stays in with somebody else in there, and as the last one loose", () => {
    const f = foeFight([{ key: "twin", in: true }, { key: "moth", in: true }, "guard"], ["duck"], { bars: 14 });
    expect(asShown(f)).toMatchObject({ does: "shut", heads: 2 });
    const last = foeFight([{ key: "twin", in: true }], ["duck"], { bars: 14 });
    expect(asShown(last)).toMatchObject({ does: "shut", heads: 1 });
  });

  it("steps back out twice in a fight at most", () => {
    const f = foeFight([{ key: "twin", in: true }, "moth"], ["duck"], { bars: 7, before: (_es, c) => void (c.gotOut = { [String(c.inCage[0])]: 2 }) });
    expect(asShown(f)).toMatchObject({ does: "shut", heads: 1 });
  });
});

describe("SCP-650", () => {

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

describe("SCP-4975", () => {

  it("where fewer stand than did as the turn began, those that stand count", () => {
    const f = foeFight([{ key: "old_wing", in: true }], ["rattle", "put_up_bars"], { bars: 12 });
    const g = playIn(f, 0, null);
    const now = bars(g);
    expect(now).toBeLessThan(12);
    expect(viewOf(g).door.short).toBe(Math.max(0, 8 - now));
  });

  it("with it loose, every bar counts for whoever is in the cage", () => {
    const f = foeFight(["old_wing", { key: "moth", in: true }], ["put_up_bars"], { bars: 0 });
    const g = playIn(f, 0);
    expect(viewOf(g).door).toMatchObject({ short: 0, press: "shut" });
  });
});

describe("the Fox Breacher", () => {
  for (const hard of [false, true]) {
    const n = hard ? 8 : 5;
    it(`rams him for ${n} at once as a door shuts without it, on ${hard ? "Hard" : "Regular"}, Cornered or Starstruck or not`, () => {
      const f = foeFight(["third_chair", { key: "moth", in: true }], ["duck"], { bars: 4 + (hard ? HARD_PUSH[1] : 0), hard });
      const night = asShown(f);
      expect(night.signs).toEqual([{ foe: f.things[0], kind: "rams", on: { thing: f.things[0] }, n }]);
      // Elbow, Elbow is 4 twice.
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
    const f = foeFight(["third_chair", { key: "twin", in: true }], [], { bars: 7 });
    expect(asShown(f).signs.map((s) => s.kind)).toEqual(["stepsOut"]);
  });
});
