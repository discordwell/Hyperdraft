// The Storm Drain Arm (mechanics/cage/foes/storm_arm.ts): the last one in comes back out before the bars are counted.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const monitor: ThingPut = { key: "monitor", in: true };
const clerk: ThingPut = { key: "clerk", in: true };
/** Who pulls whom, by their places in the row. */
const pulls = (f: FoeFight, signs: readonly { readonly foe: number; readonly kind: string; readonly on: object }[]) => signs.map((s) => [s.kind, f.things.indexOf(s.foe), f.things.indexOf((s.on as { thing: number }).thing)]);
const cells = (f: FoeFight): readonly string[][] => cageIn(f.s, f.game).cells.map((c) => [...c.kinds]);

describe("the Storm Drain Arm", () => {
  it("a loose one pulls the last one in out, and the door is judged on who is left", () => {
    // The monitor pushes 13 and the clerk 4: 15 bars hold the monitor alone.
    const f = foeFight(["storm_arm", monitor, clerk], [], { bars: 15 });
    expect(viewOf(f).door.press).toBe("shut");
    const turn = asShown(f);
    expect([pulls(f, turn.signs), turn.said]).toEqual([[["pulled", 0, 2]], ["Storm Drain Arm pulls Clerk back out of the cage."]]);
    expect(cells(turn.after)).toEqual([["beast_monitor"]]);
    expect(lineOf(turn.after, 2)).toMatchObject({ panic: 0, out: 0, fright: Math.floor(lineOf(f, 2).nerve / 2) });
  });

  it("two loose ones pull the last two, and one in the cage is pulled and pulls nobody", () => {
    const two = foeFight(["storm_arm", "storm_arm", monitor, clerk], [], { bars: 30 });
    expect(pulls(two, asShown(two).signs)).toEqual([["pulled", 0, 3], ["pulled", 1, 2]]);
    const inside = foeFight(["storm_arm", monitor, { key: "storm_arm", in: true }], [], { bars: 30 });
    const turn = asShown(inside);
    expect([pulls(inside, turn.signs), cells(turn.after)]).toEqual([[["pulled", 0, 2]], [["beast_monitor"]]]);
  });

  it("pulls nobody from an empty cage, none while it is in, and one worn out in vain", () => {
    expect(asShown(foeFight(["storm_arm", "monitor"], [], { bars: 9 })).signs).toEqual([]);
    expect(asShown(foeFight([{ key: "storm_arm", in: true }, "monitor"], [], { bars: 9 })).heads).toBe(1);
    const f = foeFight(["storm_arm", "storm_arm", clerk, monitor], [], { bars: 30 });
    cageIn(f.s, f.game).gotOut = { [f.things[3]!]: 2 };
    expect(pulls(f, asShown(f).signs)).toEqual([["pulled", 1, 2]]);
  });

  it("a door shut by a card comes too soon for it", () => {
    const f = playIn(foeFight(["storm_arm", monitor], ["slam"], { bars: 15 }), 0);
    expect([cells(f), f.signs]).toEqual([[["beast_monitor"]], []]);
  });
});
