// The Thing from the Bottom (mechanics/cage/foes/runner.ts): what is aimed at anyone else lands on it.

import { describe, expect, it } from "vitest";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const frights = (f: FoeFight): number[] => f.things.map((_, i) => lineOf(f, i).fright);

describe("the Thing from the Bottom", () => {
  it("nerve 46, push 17: a card aimed at another lands on it, the whole of it, and its noise on everyone", () => {
    const f = foeFight(["monitor", "runner"], ["surprise"]);
    expect(lineOf(f, 1)).toMatchObject({ nerve: 46, push: 17 });
    const at = playIn(f, 0, 1);
    const g = playIn(f, 0, 0);
    expect(frights(g)).toEqual(frights(at));
    expect(g.signs).toEqual([{ foe: f.things[1], kind: "stepsIn", on: { thing: f.things[0] } }]);
    expect(g.said).toEqual(["The Thing from the Bottom is in the way of The Hall Monitor, and the card lands on it."]);
    expect(at.signs).toEqual([]);
  });

  it("from the cage it's in nobody's way", () => {
    const g = playIn(foeFight(["monitor", { key: "runner", in: true }], ["surprise"]), 0, 0);
    expect([g.signs, frights(g)[0]! > 1]).toEqual([[], true]);
  });

  it("a prize aimed at another takes its move and not theirs", () => {
    const f = foeFight(["monitor", "runner"], ["prize"]);
    const alone = asShown(foeFight(["monitor"])).lost;
    expect(asShown(playIn(f, 0, 0)).lost).toBe(alone);
  });

  it("Fright on every loose thing goes round it", () => {
    const f = foeFight(["monitor", "runner"], ["duck"], { before: (_es, c) => void (c.chalk.ready = 3) });
    expect(playIn(f, 0).signs).toEqual([]);
    expect(frights(playIn(f, 0))).toEqual([3, 3]);
  });

  it("its own push holds the door it is alone behind", () => {
    expect(asShown(foeFight([{ key: "runner", in: true }, "monitor"], [], { bars: 17 })).heads).toBe(1);
    expect(asShown(foeFight([{ key: "runner", in: true }, "monitor"], [], { bars: 16 })).does).toBe("burst");
  });
});
