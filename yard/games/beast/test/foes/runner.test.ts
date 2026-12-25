// SCP-2662 (mechanics/cage/foes/runner.ts): what is aimed at anyone else lands on it.

import { describe, expect, it } from "vitest";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const frights = (f: FoeFight): number[] => f.things.map((_, i) => lineOf(f, i).fright);

describe("SCP-2662", () => {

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
});
