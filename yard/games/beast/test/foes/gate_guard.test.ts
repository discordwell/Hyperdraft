// The Gatehouse Guard (mechanics/cage/foes/gate_guard.ts): once anything is in the cage, a card of his puts up no bars.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const barsOf = (f: FoeFight): number => cageIn(f.s, f.game).bars;
const monitor: ThingPut = { key: "monitor", in: true };

describe("the Gatehouse Guard", () => {
  it("nerve 28, push 10: bars go up while the cage is empty, and none once something is in it, loose or caged as he is", () => {
    const f = foeFight(["monitor", "gate_guard"], ["put_up_bars"]);
    expect(lineOf(f, 1)).toMatchObject({ nerve: 28, push: 10 });
    const put = playIn(f, 0);
    expect([barsOf(put) > 0, put.signs]).toEqual([true, []]);
    for (const row of [[monitor, "gate_guard"], ["monitor", { key: "gate_guard", in: true }]] as const) {
      const shut = playIn(foeFight(row, ["put_up_bars"], { bars: 20 }), 0);
      expect(barsOf(shut)).toBe(20);
      expect(shut.signs).toEqual([{ foe: shut.things[1], kind: "noBars", on: { bars: barsOf(put) }, n: barsOf(put) }]);
      expect(shut.said).toEqual([`Gatehouse Guard lets no more bars go up, so the ${barsOf(put)} of your card don't.`]);
    }
  });

  it("two guards say it once", () => {
    expect(playIn(foeFight([monitor, "gate_guard", "gate_guard"], ["put_up_bars"]), 0).signs).toHaveLength(1);
  });

  it("a card's other words still do what they do, and with him gone bars go up again", () => {
    const scared = (row: readonly ThingPut[]): number => lineOf(playIn(foeFight(row, ["surprise"], { bars: 20 }), 0, 1), 1).fright;
    expect(scared([monitor, "gate_guard"])).toBe(scared([monitor, "clerk"]));
    expect(barsOf(playIn(foeFight([monitor, "clerk"], ["put_up_bars"], { bars: 20 }), 0))).toBeGreaterThan(20);
  });

  it("the bars a card sets up for the next turn still come", () => {
    const steel = playIn(foeFight([monitor, "gate_guard"], ["steel_bars"], { bars: 20 }), 0);
    expect(steel.signs).toMatchObject([{ kind: "noBars", n: 6 }]);
    expect(barsOf(asShown(steel).after)).toBe(6);
  });

  it("Baton hits 9 and Hold the Line 13, and he cuts no bars", () => {
    const one = asShown(foeFight(["gate_guard"], [], { bars: 20 }));
    const two = asShown(one.after);
    expect([one.lost, two.lost, cageIn(two.after.s, two.after.game).bars]).toEqual([9, 13, 20]);
  });
});
