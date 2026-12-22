// The Rat Swarm (mechanics/cage/foes/rats.ts): it pushes harder for every card he plays, until his next turn.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import { asShown, foeFight, lineOf, playIn, press, viewOf } from "../helpers/foe-fight.ts";

describe("the Rat Swarm", () => {
  it.each([false, true])("nerve 19, push 2: each card adds 2, loose, as it runs in, and in the cage (hard %s)", (hard) => {
    const f = foeFight([{ key: "rats", fright: 13 }, "monitor"], ["duck", "surprise", "put_up_bars"], { hard });
    expect(lineOf(f, 0)).toMatchObject({ nerve: 19, push: 2 });
    const g = playIn(f, 0);
    expect(lineOf(g, 0).push).toBe(4);
    const h = playIn(g, 1, 0);
    expect([cageIn(h.s, h.game).inCage.length, lineOf(h, 0).push]).toEqual([1, 6]);
    expect(viewOf(playIn(h, 2)).push).toBe(8);
    for (const x of [g, h]) expect(x.signs).toEqual([{ foe: f.things[0], kind: "swells", on: { thing: f.things[0] }, n: 2 }]);
  });

  it("a loud card adds its panic too", () => {
    const f = foeFight([{ key: "rats", in: true }, "monitor"], ["surprise"], { hard: true });
    expect(lineOf(playIn(f, 0, 1), 0)).toMatchObject({ panic: 1, push: 2 + 1 + 2 });
  });

  it("the door is judged on every card of the turn, and the next turn starts it over", () => {
    const f = foeFight([{ key: "rats", in: true }, "monitor"], ["duck", "duck"], { hard: true, bars: 4 });
    expect(viewOf(f).door.press).toBe("shut");
    const one = playIn(f, 0);
    expect([viewOf(one).door.press, asShown(one).does]).toEqual(["shut", "shut"]);
    const two = asShown(playIn(one, 1));
    expect([two.does, lineOf(two.after, 0).push]).toEqual(["burst", 2]);
    const loose = foeFight(["rats"], ["duck"], { hard: true });
    expect(lineOf(press(playIn(loose, 0)).after, 0).push).toBe(2);
  });
});
