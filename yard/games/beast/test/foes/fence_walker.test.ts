// SCP-3008-2 (mechanics/cage/foes/fence_walker.ts): too few bars let it out, however little it pushes.

import { describe, expect, it } from "vitest";
import { HARD_PUSH } from "../../content/hard.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { cage as CAGE_MECHANIC } from "../../mechanics/cage/index.ts";
import { REFUSED } from "../../mechanics/cage/words.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, keyBy, playIn, thingId, viewOf } from "../helpers/foe-fight.ts";

const walker: ThingPut = { key: "fence_walker", in: true };

describe("SCP-3008-2", () => {
  it.each([[false, 11, false], [false, 12, true], [true, 13, false], [true, 14, true]] as const)("steps over a wall under 12, 14 on Hard (hard %s, %i bars: held %s)", (hard, bars, held) => {
    const turn = asShown(foeFight([walker, "monitor"], [], { hard, bars }));
    expect([turn.heads, turn.signs.map((s) => s.kind)]).toEqual(held ? [1, []] : [0, ["stepsOver"]]);
  });

  it("steps over a door he holds on others, and a door a card shuts", () => {
    const held = asShown(foeFight([walker, { key: "crawler", in: true }, "monitor"], [], { bars: 8 }), "hold");
    expect([held.heads, held.signs.map((s) => s.kind)]).toEqual([1, ["stepsOver"]]);
    const slam = playIn(foeFight([walker, "monitor"], ["slam"], { bars: 11 }), 0);
    const cage = cageIn(slam.s, slam.game);
    expect([slam.signs.map((s) => s.kind), cage.cells, cage.bars]).toEqual([["stepsOver"], [], 0]);
  });

  // Regression (a fresh player, 2026-12-22): HOLD DOOR was offered at 18 health over six bars, and it stepped over them all the same.
  it("alone in the cage behind a low wall the door is not his to hold, and says why; behind a tall one, or beside a thing that stays in, it is", () => {
    const ends = (f: FoeFight): readonly string[] => legalActions(f.game, f.s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));
    const alone = foeFight([walker, "monitor"], [], { bars: 8 });
    expect(ends(alone)).toEqual(["press"]);
    expect(viewOf(alone).door).toMatchObject({ press: "burst", hold: null, holdOff: null, keepsNobody: true });
    expect(CAGE_MECHANIC.endTurn!.problem(read(alone.s, alone.game), "hold")).toBe(REFUSED.hold("keeps-nobody"));
    const beside = foeFight([walker, { key: "crawler", in: true }, "monitor"], [], { bars: 8 });
    expect(ends(beside)).toEqual(["press", "hold"]);
    expect(viewOf(beside).door.keepsNobody).toBeUndefined();
  });

  it("Force It Shut is refused behind so low a wall, and with others in there it takes them and lets SCP-3008-2 out", () => {
    const beside = keyBy((nerve, push) => nerve < 12 && push > 2 && push <= 8);
    expect(() => playIn(foeFight([walker, "monitor"], ["final_round"], { bars: 8 }), 0)).toThrow(/not legal/);
    const f = playIn(foeFight([walker, { key: beside, in: true }, "monitor"], ["final_round"], { bars: 8 }), 0);
    expect([cageIn(f.s, f.game).cells.map((c) => c.kinds), f.signs]).toEqual([[[thingId(beside)]], []]);
  });

  it("beside a crawler on Hard, both are held by bars that fit their push, 14 and what Hard adds to each, with no more than 1 to spare", () => {
    const heads = (bars: number): number => asShown(foeFight([{ key: "fence_walker", in: true }, { key: "crawler", in: true }, "monitor"], [], { hard: true, bars })).heads;
    const push = 14 + 2 * HARD_PUSH[2];
    expect([push, push + 1, push + 2].map(heads)).toEqual([2, 2, 1]);
  });
});
