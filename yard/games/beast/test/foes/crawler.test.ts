// The Shutter Crawler (mechanics/cage/foes/crawler.ts): too many bars let it out.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const cage = (f: FoeFight) => cageIn(f.s, f.game);
const crawler: ThingPut = { key: "crawler", in: true };

describe("the Shutter Crawler", () => {
  // It pushes 6: 12 bars leave 6 to spare, and 10 leave 4.
  it.each([[false, 12, true], [false, 13, false], [true, 10, true], [true, 11, false]] as const)("slips out past 6 to spare, 4 on Hard (hard %s, %i bars: held %s)", (hard, bars, held) => {
    const turn = asShown(foeFight([crawler, "kennel_dog"], [], { hard, bars }));
    expect([turn.heads, turn.signs.map((s) => s.kind)]).toEqual(held ? [1, []] : [0, ["slips"]]);
    expect(cage(turn.after).bars).toBe(0);
  });

  it("gets out at half its nerve with no panic, makes its move that turn, and the door shuts on the rest", () => {
    const turn = asShown(foeFight([{ key: "crawler", in: true, panic: 3 }, { key: "kennel_dog", in: true }], [], { bars: 40 }));
    expect(turn.said).toEqual(["Shutter Crawler slips out between the bars as the door shuts."]);
    expect(lineOf(turn.after, 0)).toMatchObject({ fright: 8, panic: 0, out: 0 });
    expect(cage(turn.after).cells.map((c) => c.heads)).toEqual([1]);
    expect(turn.lost).toBe(7);
  });

  it("a door he holds has none to spare, and A Hundred Days holds it", () => {
    expect(asShown(foeFight([crawler, "kennel_dog"], [], { bars: 2 }), "hold").heads).toBe(1);
    expect(cage(playIn(foeFight([crawler, "kennel_dog"], ["hundred_days"], { bars: 40 }), 0)).cells).toHaveLength(1);
  });

  it("gets out twice, and the third door keeps it: its line says so and asks nothing of the bars", () => {
    const f = foeFight([crawler, "kennel_dog"], [], { bars: 40 });
    const uid = lineOf(f, 0).uid;
    cage(f).gotOut = { [uid]: 1 };
    const second = asShown(f);
    expect([second.heads, cage(second.after).gotOut]).toEqual([0, { [uid]: 2 }]);
    expect(lineOf(second.after, 0)).toMatchObject({ worn: true });
    expect(lineOf(second.after, 0).foe?.bars).toBeUndefined();
    cage(f).gotOut = { [uid]: 2 };
    expect([asShown(f).heads, asShown(f).signs]).toEqual([1, []]);
  });
});
