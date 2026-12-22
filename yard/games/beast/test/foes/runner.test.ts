// The Thing from the Bottom (mechanics/cage/foes/runner.ts): it is in the cage alone.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const near: ThingPut = { key: "runner", fright: 45 };
const monitor: ThingPut = { key: "monitor", in: true, panic: 2 };
/** Who is in the cage, by their places in the row. */
const inside = (f: FoeFight): number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));

describe("the Thing from the Bottom", () => {
  it("squeezes out everyone in the cage as it runs in, one that is worn out too, and counts none of them", () => {
    const f = foeFight([monitor, near, { key: "clerk", in: true }], ["found_you"]);
    cageIn(f.s, f.game).gotOut = { [f.things[2]!]: 2 };
    const ran = playIn(f, 0, 1);
    expect(inside(ran)).toEqual([1]);
    expect(ran.said).toEqual(["The Thing from the Bottom squeezes The Hall Monitor out of the cage.", "The Thing from the Bottom squeezes Clerk out of the cage."]);
    expect(lineOf(ran, 0)).toMatchObject({ panic: 0, fright: Math.floor(lineOf(f, 0).nerve / 2) });
    expect(cageIn(ran.s, ran.game)).toMatchObject({ gotOut: { [f.things[2]!]: 2 }, escaped: 2 });
  });

  it("whoever would run in behind it waits, and runs in by the same turn's next card once a card's door has shut on it", () => {
    const f = foeFight([near, { key: "monitor", fright: 32 }, "clerk"], ["hello", "slam", "duck"], { bars: 40 });
    const ran = playIn(f, 0);
    expect([inside(ran), lineOf(ran, 1).waits]).toEqual([[0], true]);
    const shut = playIn(ran, 1);
    const next = inside(shut).length > 0 ? shut : playIn(shut, 2);
    expect([cageIn(next.s, next.game).cells.length, inside(next)]).toEqual([1, [1]]);
  });

  it("left alone in the cage it is held by its own push", () => {
    expect(asShown(foeFight([{ key: "runner", in: true }, "monitor"], [], { bars: 17 })).heads).toBe(1);
    expect(asShown(foeFight([{ key: "runner", in: true }, "monitor"], [], { bars: 16 })).does).toBe("burst");
  });
});
