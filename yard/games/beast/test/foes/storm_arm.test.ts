// The Storm Drain Arm (mechanics/cage/foes/storm_arm.ts): the last one in comes back out before the bars are counted.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const dog: ThingPut = { key: "kennel_dog", in: true };
const moth: ThingPut = { key: "big_moth", in: true };
/** Who pulls whom, by their places in the row. */
const pulls = (f: FoeFight, signs: readonly { readonly foe: number; readonly kind: string; readonly on: object }[]) => signs.map((s) => [s.kind, f.things.indexOf(s.foe), f.things.indexOf((s.on as { thing: number }).thing)]);
const cells = (f: FoeFight): readonly string[][] => cageIn(f.s, f.game).cells.map((c) => [...c.kinds]);

describe("the Storm Drain Arm", () => {
  it("a loose one pulls the last one in out, and the door is judged on who is left", () => {
    // The dog pushes 7 and the moth 10: 9 bars hold the dog alone.
    const f = foeFight(["storm_arm", dog, moth], [], { bars: 9 });
    expect(viewOf(f).door.press).toBe("shut");
    const turn = asShown(f);
    expect([pulls(f, turn.signs), turn.said]).toEqual([[["pulled", 0, 2]], ["Storm Drain Arm pulls Floodlight Moth back out of the cage."]]);
    expect(cells(turn.after)).toEqual([["beast_a3_kennel_dog"]]);
    expect(lineOf(turn.after, 2)).toMatchObject({ panic: 0, out: 0, fright: Math.floor(lineOf(f, 2).nerve / 2) });
  });

  it("two loose ones pull the last two, and one in the cage is pulled and pulls nobody", () => {
    const two = foeFight(["storm_arm", "storm_arm", dog, moth], [], { bars: 30 });
    expect(pulls(two, asShown(two).signs)).toEqual([["pulled", 0, 3], ["pulled", 1, 2]]);
    const inside = foeFight(["storm_arm", dog, { key: "storm_arm", in: true }], [], { bars: 30 });
    const turn = asShown(inside);
    expect([pulls(inside, turn.signs), cells(turn.after)]).toEqual([[["pulled", 0, 2]], [["beast_a3_kennel_dog"]]]);
  });

  it("pulls nobody from an empty cage, none while it is in, and one worn out in vain", () => {
    expect(asShown(foeFight(["storm_arm", "kennel_dog"], [], { bars: 9 })).signs).toEqual([]);
    expect(asShown(foeFight([{ key: "storm_arm", in: true }, "kennel_dog"], [], { bars: 9 })).heads).toBe(1);
    const f = foeFight(["storm_arm", "storm_arm", moth, dog], [], { bars: 30 });
    cageIn(f.s, f.game).gotOut = { [f.things[3]!]: 2 };
    expect(pulls(f, asShown(f).signs)).toEqual([["pulled", 1, 2]]);
  });

  it("a door shut by a card comes too soon for it", () => {
    const f = playIn(foeFight(["storm_arm", dog], ["slam"], { bars: 9 }), 0);
    expect([cells(f), f.signs]).toEqual([[["beast_a3_kennel_dog"]], []]);
  });
});
