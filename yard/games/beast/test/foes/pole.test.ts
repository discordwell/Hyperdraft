// SCP-076-2 (mechanics/cage/foes/pole.ts): one card gives it 6 Fright at most, 5 on Hard.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { frightOf, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight, i: number): number => frightOf(f.s, thingAt(f.s, i, f.game), f.game);

describe("SCP-076-2", () => {

  // Regression (the foes' critic, 2026-12-22): what the cap kept off counted as past its nerve, and Surprise!+ sent it on.
  it("what is over its most is lost: a card that sends on what is past a nerve sends none of it", () => {
    // Surprise!+: 8, and a noise of 1 that makes no panic.
    const far = playIn(foeFight(["pole", "monitor"], [["surprise", 1]], { hard: true }), 0, 0);
    expect([fright(far, 0), fright(far, 1)]).toEqual([5, 1]);
    const near = foeFight([{ key: "pole", fright: lineOf(foeFight(["pole"], [], { hard: true }), 0).nerve - 2 }, "monitor"], [["surprise", 1]], { hard: true });
    expect(fright(playIn(near, 0, 0), 1)).toBe(3 + 1);
  });
});
