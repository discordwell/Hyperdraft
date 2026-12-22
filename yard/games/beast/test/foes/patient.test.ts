// A Cured Patient (mechanics/cage/foes/patient.ts): in the cage it pushes only with its panic.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

describe("a Cured Patient", () => {
  it("brought in exactly it pushes nothing: a door shuts on it with no bar up, and it is a head", () => {
    const f = playIn(foeFight([{ key: "patient", fright: 12 }, "security"], ["surprise"]), 0, 0);
    expect([lineOf(f, 0).inCage, lineOf(f, 0).panic, viewOf(f).push]).toEqual([true, 0, 0]);
    const turn = asShown(f);
    expect([turn.does, turn.heads, cageIn(turn.after.s, turn.after.game).cells.map((c) => c.heads)]).toEqual(["shut", 1, [1]]);
  });

  it("pushes with its panic, and with no more once it is calm", () => {
    const f = playIn(foeFight([{ key: "patient", fright: 15 }, "security"], ["surprise", "encore", "hold_still"]), 0, 0);
    expect([lineOf(f, 0).panic, viewOf(f).push, viewOf(f).door.press]).toEqual([3, 3, "burst"]);
    // A noise it hears in the cage is panic too.
    const loud = playIn(f, 1);
    expect(viewOf(loud).push).toBe(3 + 3);
    expect(viewOf(playIn(loud, 2)).push).toBe(0);
  });

  it("beside another it adds a head and no push", () => {
    const f = foeFight([{ key: "patient", in: true }, { key: "security", in: true }, "clerk"], [], { bars: 8 });
    const turn = asShown(f);
    expect([viewOf(f).push, turn.does, turn.heads]).toEqual([8, "shut", 2]);
  });
});
