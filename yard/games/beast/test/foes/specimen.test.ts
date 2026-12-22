// The Lab Specimen (mechanics/cage/foes/specimen.ts): the more of them in the cage, the harder each pushes.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const four = (inside: number): ThingPut[] => Array.from({ length: 4 }, (_, i) => (i < inside ? { key: "specimen", in: true } : "specimen"));

describe("the Lab Specimen", () => {
  it.each([[false, [3, 8, 15, 24]], [true, [3, 10, 21, 36]]] as const)("one to four of them alone together push 3, 8, 15, 24, and 3, 10, 21, 36 on Hard (hard %s)", (hard, pushes) => {
    expect([1, 2, 3, 4].map((n) => viewOf(foeFight(four(n), [], { hard })).push)).toEqual(pushes);
  });

  it("counts anything in there with it, and the number on a loose one is what it would push with", () => {
    const f = foeFight(["specimen", { key: "security", in: true }, { key: "clerk", in: true }]);
    expect([0, 1, 2].map((i) => lineOf(f, i).push)).toEqual([5, 8, 4]);
    expect(viewOf(f).push).toBe(12);
  });

  it("one more running in raises the push of every one in the cage, and the door is judged on it", () => {
    const f = foeFight([{ key: "specimen", in: true }, { key: "specimen", in: true }, { key: "specimen", fright: 8 }, "clerk"], ["found_you"], { bars: 14 });
    expect(viewOf(f).door.press).toBe("shut");
    const g = playIn(f, 0, 2);
    expect(cageIn(g.s, g.game).inCage).toHaveLength(3);
    expect([0, 1, 2].map((i) => lineOf(g, i).push - lineOf(g, i).panic)).toEqual([5, 5, 5]);
    expect(asShown(g).does).toBe("burst");
  });

  it("says its question with its own number first in its line", () => {
    expect([false, true].map((hard) => lineOf(foeFight(["specimen"], [], { hard }), 0).foe?.says)).toEqual([
      "In the cage it pushes 1 harder for each other thing in there with it.",
      "In the cage it pushes 2 harder for each other thing in there with it.",
    ]);
  });
});
