// A Wrong Copy (mechanics/cage/foes/copy.ts): it pushes harder for every card he aims at anything else.

import { describe, expect, it } from "vitest";
import { LEARNS } from "../../mechanics/cage/foes/copy.ts";
import type { FoeFight, Told } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const push = (f: FoeFight, i = 0): number => lineOf(f, i).push - lineOf(f, i).panic;
const copied = (t: Told) => t.signs.filter((s) => s.kind === "copies");

describe("a Wrong Copy", () => {
  it.each([[false], [true]])("pushes harder for each card he aims at something else, and for no other (hard %s)", (hard) => {
    const f = foeFight(["copy", "scp_914"], ["put_up_bars", "hello", "surprise", "surprise", "jump_scare"], { hard });
    const bars = playIn(f, 0), noise = playIn(bars, 1), itself = playIn(noise, 2, 0), first = playIn(itself, 3, 1), second = playIn(first, 4, 1);
    expect([bars, noise, itself, first, second].map((g) => push(g) - push(f))).toEqual([0, 0, 0, LEARNS, 2 * LEARNS]);
    expect([bars, noise, itself, first, second].map((g) => copied(g).length)).toEqual([0, 0, 0, 1, 1]);
    expect(copied(first)).toEqual([{ foe: f.things[0], kind: "copies", on: { thing: f.things[0] }, n: LEARNS }]);
    expect(first.said).toContain(`Wrong Copy copies your card, and pushes ${LEARNS} harder from now on.`);
  });

  it("counts a card that hits more than once as one, and the other of two copies one he aims at the first", () => {
    const f = foeFight(["copy", "copy", "scp_914"], ["peekaboo", "surprise"]);
    const hits = playIn(f, 0, 2);
    expect([push(hits, 0), push(hits, 1)].map((n) => n - push(f))).toEqual([LEARNS, LEARNS]);
    const one = playIn(f, 1, 0);
    expect([push(one, 0), push(one, 1)].map((n) => n - push(f))).toEqual([0, LEARNS]);
  });

  it("copies him from the cage, and the door it is shut in at counts all of it, as shown", () => {
    const f = foeFight([{ key: "copy", in: true }, "scp_914"], ["surprise", "duck"], { bars: push(foeFight(["copy"])) + LEARNS - 1 });
    expect([asShown(f).does, asShown(playIn(f, 1)).does]).toEqual(["shut", "shut"]);
    expect(asShown(playIn(f, 0, 1)).does).toBe("burst");
  });

  it("keeps what it has learned from turn to turn, and as it gets out", () => {
    const loose = playIn(foeFight(["copy", "scp_914"], ["surprise"]), 0, 1);
    expect(push(asShown(loose).after)).toBe(push(loose));
    const { does, after } = asShown(playIn(foeFight([{ key: "copy", in: true }, "scp_914"], ["surprise"]), 0, 1));
    expect([does, lineOf(after, 0).out, push(after)]).toEqual(["burst", 1, push(loose)]);
  });
});
