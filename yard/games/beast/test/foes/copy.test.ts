// A Wrong Copy (mechanics/cage/foes/copy.ts): it hits with half of his biggest scare of the turn.

import { describe, expect, it } from "vitest";
import { asShown, foeFight, lineOf, moveOf, playIn, press } from "../helpers/foe-fight.ts";

describe("a Wrong Copy", () => {
  it("hits for 4 with nothing scared, and the number on it goes up as a bigger scare lands", () => {
    const f = foeFight(["copy", "vents"], ["put_up_bars", "surprise", "jump_scare", "surprise"]);
    expect([moveOf(f, 0), moveOf(playIn(f, 0), 0)]).toEqual(["Subscribe and Like! 4", "Subscribe and Like! 4"]);
    // Surprise! lands 6, half of which is under its least.
    const small = playIn(f, 1, 1);
    expect([lineOf(small, 1).fright, moveOf(small, 0)]).toEqual([6, "Subscribe and Like! 4"]);
    const big = playIn(small, 2, 1);
    const landed = lineOf(big, 1).fright - 6;
    expect(landed).toBeGreaterThan(9);
    expect(moveOf(big, 0)).toBe(`Subscribe and Like! ${Math.floor(landed / 2)}`);
    // It does that scare back as it lands, and says what it comes to.
    expect([small.signs, big.signs].map((of) => of.filter((s) => s.kind === "copies").map((s) => s.n))).toEqual([[], [Math.floor(landed / 2)]]);
    // Another small one after it changes nothing: it is the biggest, not the sum and not the last.
    expect(moveOf(playIn(big, 3, 1), 0)).toBe(moveOf(big, 0));
  });

  it("the hit that lands is the one on its head", () => {
    const [scared, not] = [playIn(foeFight(["copy", "monitor"], ["jump_scare"]), 0, 1), foeFight(["copy", "monitor"], ["jump_scare"])];
    const hit = Number(moveOf(scared, 0).match(/\d+$/)![0]);
    expect(asShown(scared).lost - asShown(not).lost).toBe(hit - 4);
  });

  it.each([[false, 12], [true, 18]] as const)("hits for 12 at most, 18 on Hard (hard %s)", (hard, most) => {
    // Double Take gives a thing as much Fright again as it has: 20 and its noise, then 39 and its noise.
    const scared = (fright: number) => moveOf(playIn(foeFight(["copy", { key: "vents", fright }], ["double_take"], { hard }), 0, 1), 0);
    expect([scared(20), scared(39)]).toEqual(["Subscribe and Like! 10", `Subscribe and Like! ${most}`]);
  });

  it("two copy the same scare, and each new turn starts at 4 again", () => {
    const f = playIn(foeFight(["copy", "copy", "monitor"], ["jump_scare"]), 0, 2);
    expect(moveOf(f, 0)).toBe(moveOf(f, 1));
    expect(moveOf(f, 0)).not.toMatch(/ 4$/);
    const { after } = press(f);
    expect([moveOf(after, 0), moveOf(after, 1)]).toEqual(["Wrong Prize 4", "Wrong Prize 4"]);
  });
});
