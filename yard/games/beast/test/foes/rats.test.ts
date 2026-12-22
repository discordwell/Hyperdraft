// The Rat Swarm (mechanics/cage/foes/rats.ts): in the cage it pushes harder for every card he plays after it.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

describe("the Rat Swarm", () => {
  it.each([[false, 1], [true, 2]] as const)("nerve 19, push 7: the card that runs it in is not counted, and each one after it adds 1, 2 on Hard (hard %s)", (hard, more) => {
    const f = foeFight([{ key: "rats", fright: 13 }, "monitor"], ["surprise", "duck", "put_up_bars"], { hard });
    expect(lineOf(f, 0)).toMatchObject({ nerve: 19, push: 7 });
    const g = playIn(f, 0, 0);
    expect([cageIn(g.s, g.game).inCage.length, lineOf(g, 0).push]).toEqual([1, 7]);
    const h = playIn(g, 1);
    expect(lineOf(h, 0).push).toBe(7 + more);
    expect([g.signs, h.signs]).toEqual([[], [{ foe: f.things[0], kind: "swells", on: { thing: f.things[0] }, n: more }]]);
    expect(viewOf(playIn(h, 2)).push).toBe(7 + 2 * more);
  });

  it("a loud card adds its panic too, and cards played while it is loose add nothing", () => {
    const f = foeFight([{ key: "rats", in: true }, "monitor"], ["surprise"], { hard: true });
    expect(lineOf(playIn(f, 0, 1), 0)).toMatchObject({ panic: 1, push: 7 + 1 + 2 });
    expect(lineOf(playIn(foeFight(["rats"], ["duck"], { hard: true }), 0), 0).push).toBe(7);
  });

  it("the last card is what the door is judged on, and out of the cage it is back to 7", () => {
    const f = foeFight([{ key: "rats", in: true }, "monitor"], ["duck"], { hard: true, bars: 8 });
    expect(viewOf(f).door.press).toBe("shut");
    const g = playIn(f, 0);
    const out = asShown(g);
    expect([out.does, lineOf(out.after, 0).push]).toEqual(["burst", 7]);
  });
});
