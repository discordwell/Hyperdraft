// The Hammer Down (mechanics/cage/foes/gate_guard.ts): once anything is in the cage, a card of his puts up no bars.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn } from "../helpers/foe-fight.ts";

const barsOf = (f: FoeFight): number => cageIn(f.s, f.game).bars;
const monitor: ThingPut = { key: "monitor", in: true };

describe("the Hammer Down", () => {

  it("the bars a card sets up for the next turn still come", () => {
    const steel = playIn(foeFight([monitor, "gate_guard"], ["steel_bars"], { bars: 20 }), 0);
    expect(steel.signs).toMatchObject([{ kind: "noBars", n: 6 }]);
    expect(barsOf(asShown(steel).after)).toBe(6);
  });

  it("Shoulder Charge hits 9 and Bring It Down 13, and he cuts no bars", () => {
    const one = asShown(foeFight(["gate_guard"], [], { bars: 20 }));
    const two = asShown(one.after);
    expect([one.lost, two.lost, cageIn(two.after.s, two.after.game).bars]).toEqual([9, 13, 20]);
  });
});
