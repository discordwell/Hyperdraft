// A Cured Patient (mechanics/cage/foes/patient.ts): it steps in front of SCP-049, and in the cage it pushes only with its panic.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

describe("a Cured Patient", () => {
  it("a card aimed at SCP-049 lands on it while it is loose, and past its nerve that is panic; from the cage it steps in front of nobody", () => {
    const f = foeFight(["scp_049", { key: "patient", fright: 15 }], ["surprise", "surprise"]);
    const g = playIn(f, 0, 0);
    // What the card does to SCP-049's slip is his (scp_049.test.ts).
    const its = (x: typeof g) => x.signs.filter((s) => s.foe !== f.things[0]).map((s) => s.kind);
    expect(its(g)).toEqual(["stepsIn"]);
    expect([lineOf(g, 1).inCage, lineOf(g, 1).panic, viewOf(g).push]).toEqual([true, 3, 3]);
    const h = playIn(g, 1, 0);
    expect(its(h)).toEqual([]);
    expect(lineOf(h, 0).fright).toBeGreaterThan(lineOf(g, 0).fright + 1);
  });

  it("brought in exactly it pushes nothing: a door shuts on it with no bar up, and it is a head", () => {
    const f = playIn(foeFight([{ key: "patient", fright: 12 }, "monitor"], ["surprise"]), 0, 0);
    expect([lineOf(f, 0).inCage, lineOf(f, 0).panic, viewOf(f).push]).toEqual([true, 0, 0]);
    const turn = asShown(f);
    expect([turn.does, turn.heads, cageIn(turn.after.s, turn.after.game).cells.map((c) => c.heads)]).toEqual(["shut", 1, [1]]);
  });

  it("pushes with its panic, and with no more once it is calm", () => {
    const f = playIn(foeFight([{ key: "patient", fright: 15 }, "monitor"], ["surprise", "encore", "hold_still"]), 0, 0);
    expect([lineOf(f, 0).panic, viewOf(f).push, viewOf(f).door.press]).toEqual([3, 3, "burst"]);
    // A noise it hears in the cage is panic too.
    const loud = playIn(f, 1);
    expect(viewOf(loud).push).toBe(3 + 3);
    expect(viewOf(playIn(loud, 2)).push).toBe(0);
  });

  it("beside another it adds a head and no push", () => {
    const f = foeFight([{ key: "patient", in: true }, { key: "monitor", in: true }, "eyes"], [], { bars: 13 });
    const turn = asShown(f);
    expect([viewOf(f).push, turn.does, turn.heads]).toEqual([13, "shut", 2]);
  });
});
