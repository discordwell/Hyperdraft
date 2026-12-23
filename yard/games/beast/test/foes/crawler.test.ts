// The Shutter Crawler (mechanics/cage/foes/crawler.ts): too many bars let it out.

import { describe, expect, it } from "vitest";
import { HARD_PUSH } from "../../content/hard.ts";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const cage = (f: FoeFight) => cageIn(f.s, f.game);
const crawler: ThingPut = { key: "crawler", in: true };

describe("the Shutter Crawler", () => {
  // It pushes 4, and on Hard what Hard adds more: 8 bars leave 4 to spare, and one more than its push on Hard leaves 1.
  it.each([[false, 8, true], [false, 9, false], [true, 5 + HARD_PUSH[2], true], [true, 6 + HARD_PUSH[2], false]] as const)("slips out past 4 to spare, 1 on Hard (hard %s, %i bars: held %s)", (hard, bars, held) => {
    const turn = asShown(foeFight([crawler, "monitor"], [], { hard, bars }));
    expect([turn.heads, turn.signs.map((s) => s.kind)]).toEqual(held ? [1, []] : [0, ["slips"]]);
    expect(cage(turn.after).bars).toBe(0);
  });

  it("gets out at half its nerve with no panic, makes its move that turn, and the door shuts on the rest", () => {
    const turn = asShown(foeFight([{ key: "crawler", in: true, panic: 3 }, { key: "monitor", in: true }], [], { bars: 40 }));
    expect(turn.said).toEqual(["Shutter Crawler slips out between the bars as the door shuts."]);
    expect(lineOf(turn.after, 0)).toMatchObject({ fright: 8, panic: 0, out: 0 });
    expect(cage(turn.after).cells.map((c) => c.heads)).toEqual([1]);
    expect(turn.lost).toBe(5);
  });

  it("a door he holds has none to spare, and A Hundred Days holds it", () => {
    expect(asShown(foeFight([crawler, "monitor"], [], { bars: 2 }), "hold").heads).toBe(1);
    expect(cage(playIn(foeFight([crawler, "monitor"], ["hundred_days"], { bars: 40 }), 0)).cells).toHaveLength(1);
  });

  // 2026-12-22, the Old Watchtower: with the Thing in the Old Wing beside it, bars too new to count are no gap either.
  it("counts no bar to spare that does not count at the door", () => {
    const f = foeFight([{ key: "old_wing", in: true }, crawler], ["put_up_bars"], { hard: true, bars: 12 });
    const turn = asShown(playIn(f, 0));
    expect([turn.heads, turn.signs.filter((s) => s.kind === "slips")]).toEqual([2, []]);
  });

  it("gets out twice, and the third door keeps it: its line says so and asks nothing of the bars", () => {
    const f = foeFight([crawler, "monitor"], [], { bars: 40 });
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
