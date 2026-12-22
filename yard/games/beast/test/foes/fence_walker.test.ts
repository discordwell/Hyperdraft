// The Fence Walker (mechanics/cage/foes/fence_walker.ts): too few bars let it out, however little it pushes.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn } from "../helpers/foe-fight.ts";

const walker: ThingPut = { key: "fence_walker", in: true };

describe("the Fence Walker", () => {
  it.each([[false, 11, false], [false, 12, true], [true, 13, false], [true, 14, true]] as const)("steps over a wall under 12, 14 on Hard (hard %s, %i bars: held %s)", (hard, bars, held) => {
    const turn = asShown(foeFight([walker, "monitor"], [], { hard, bars }));
    expect([turn.heads, turn.signs.map((s) => s.kind)]).toEqual(held ? [1, []] : [0, ["stepsOver"]]);
  });

  it("steps over a door he holds, and a door a card shuts", () => {
    expect(asShown(foeFight([walker, "monitor"], [], { bars: 8 }), "hold").heads).toBe(0);
    const slam = playIn(foeFight([walker, "monitor"], ["slam"], { bars: 11 }), 0);
    const cage = cageIn(slam.s, slam.game);
    expect([slam.signs.map((s) => s.kind), cage.cells, cage.bars]).toEqual([["stepsOver"], [], 0]);
  });

  it("beside a crawler on Hard, both are held by bars that fit their push of 14, with no more than 1 to spare", () => {
    const heads = (bars: number): number => asShown(foeFight([{ key: "fence_walker", in: true }, { key: "crawler", in: true }, "monitor"], [], { hard: true, bars })).heads;
    expect([14, 15, 16].map(heads)).toEqual([2, 2, 1]);
  });
});
