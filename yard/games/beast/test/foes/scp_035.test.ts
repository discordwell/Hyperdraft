// SCP-035 (mechanics/cage/foes/scp_035.ts): it falls off whoever runs in, and loses its next move.

import { describe, expect, it } from "vitest";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn } from "../helpers/foe-fight.ts";

/** One short of a guard's nerve: Surprise! at him runs him in. */
const READY = { key: "gate_guard", fright: lineOf(foeFight(["gate_guard"]), 0).nerve - 1, move: "Shoulder Charge" } as const;
const CORRODE = { key: "scp_035", move: "Corrode" } as const;
const shown = (f: FoeFight): readonly unknown[] => [moveOf(f, 0), lineOf(f, 0).foe?.lostBy ?? null];

describe("SCP-035", () => {
  it("loses the move on its sign as a guard runs in, and has the next one of its order the turn after", () => {
    const f = foeFight([CORRODE, READY], ["surprise", "duck"], { bars: 40 });
    const fell = playIn(f, 0, 1);
    expect([f, fell, playIn(fell, 1)].map(shown)).toEqual([["Corrode 7x2", null], ["Hesitate", "fell"], ["Hesitate", "fell"]]);
    const turn = asShown(fell);
    expect([turn.does, turn.lost, shown(turn.after)]).toEqual(["shut", 0, ["Speak Softly 5", null]]);
  });

  it("makes its move where nobody runs in, and loses one move for two who do", () => {
    expect(asShown(foeFight([CORRODE, READY])).lost).toBe(7 * 2 + 9);
    // The noise of the one Surprise! runs the other guard in behind the first.
    const two = playIn(foeFight([CORRODE, READY, READY], ["surprise"], { bars: 40 }), 0, 1);
    expect([lineOf(two, 1).inCage, lineOf(two, 2).inCage, shown(two), shown(asShown(two).after)]).toEqual([true, true, ["Hesitate", "fell"], ["Speak Softly 5", null]]);
  });

  it("holds a prize where that took its move before the prize's noise ran the guard in", () => {
    const f = playIn(foeFight([CORRODE, READY], ["prize"], { bars: 40 }), 0, 0);
    expect([lineOf(f, 1).inCage, ...shown(f), lineOf(f, 0).marks.map((m) => m.id)]).toEqual([true, "Hesitate", null, ["prize"]]);
  });
});
