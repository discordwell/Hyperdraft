// Fox Shield (mechanics/cage/foes/hands.ts): the loose thing right behind them waits until they run in.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const waits = (f: FoeFight): readonly boolean[] => f.things.map((_, i) => lineOf(f, i).waits === true);
const at = (key: string, fright: number): ThingPut => ({ key, fright });

describe("Fox Shield", () => {

  it("as they run in, the one they held runs in right behind them if its nerve is gone, and stays out if not", () => {
    const ready = foeFight([at("hands", 5), at("monitor", 34)], ["surprise"]);
    expect(inside(playIn(ready, 0, 0))).toEqual([0, 1]);
    const not = playIn(foeFight([at("hands", 5), at("monitor", 20)], ["surprise"]), 0, 0);
    expect([inside(not), waits(not)]).toEqual([[0], [false, false]]);
  });

  it("while the thing behind them is in the cage they hold the next one, and with nobody behind they hold nobody", () => {
    expect(waits(foeFight(["hands", { key: "monitor", in: true }, "monitor"]))).toEqual([false, false, true]);
    expect(waits(foeFight(["monitor", "hands"]))).toEqual([false, false]);
  });

  it("hands that get out of the cage hold again", () => {
    const out = asShown(foeFight([{ key: "hands", in: true }, "monitor"])).after;
    expect([inside(out), waits(out)]).toEqual([[], [false, true]]);
  });
});
