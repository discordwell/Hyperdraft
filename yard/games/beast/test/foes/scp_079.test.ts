// SCP-079 (mechanics/cage/foes/scp_079.ts): its hits break his bars before they reach him.

import { describe, expect, it } from "vitest";
import { asShown, foeFight, moveOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const SLAM = { key: "scp_079", move: "Slam Every Door" } as const;

describe("SCP-079", () => {
  it("breaks a bar for each point it hits for, and the bars past its hit stay up", () => {
    const f = foeFight([SLAM], [], { bars: 20 });
    expect(moveOf(f, 0)).toBe("Slam Every Door 13");
    const turn = asShown(f);
    expect([turn.lost, viewOf(turn.after).bars]).toEqual([0, 7]);
    expect(turn.signs).toEqual([{ foe: f.things[0], kind: "cutsBars", on: { bars: 13 }, n: 13 }]);
    expect(turn.said).toEqual(["SCP-079 cuts 13 bars off the cage."]);
  });

  it("hits him, past his Block, for what the bars do not take, and for all of it with none up", () => {
    const short = asShown(playIn(foeFight([SLAM], ["duck"], { bars: 4 }), 0));
    expect([short.lost, viewOf(short.after).bars]).toEqual([13 - 4 - 5, 0]);
    const none = asShown(foeFight([SLAM]));
    expect([none.lost, none.signs]).toEqual([13, []]);
  });

  it("meets only the bars his door leaves, since the door shuts first", () => {
    const turn = asShown(foeFight([SLAM, { key: "moth", in: true }], [], { bars: 10 }));
    expect([turn.does, turn.lost]).toEqual(["shut", 13]);
  });

  it("is the only one there whose hits the bars stop", () => {
    const turn = asShown(foeFight(["crawler"], [], { bars: 10 }));
    expect([turn.lost, viewOf(turn.after).bars]).toEqual([5, 10]);
  });
});
