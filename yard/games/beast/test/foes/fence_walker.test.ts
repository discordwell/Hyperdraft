// SCP-3008-2 (mechanics/cage/foes/fence_walker.ts): too few bars let it out, however little it pushes.

import { describe, expect, it } from "vitest";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { cage as CAGE_MECHANIC } from "../../mechanics/cage/index.ts";
import { REFUSED } from "../../mechanics/cage/words.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { foeFight, viewOf } from "../helpers/foe-fight.ts";

const walker: ThingPut = { key: "fence_walker", in: true };

describe("SCP-3008-2", () => {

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
});
