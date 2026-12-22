// Act 1's things that ask about the end of his turn (mechanics/cage/foes: tapper; 2026-12-22).

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const bars = (f: FoeFight): number => cageIn(f.s, f.game).bars;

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
