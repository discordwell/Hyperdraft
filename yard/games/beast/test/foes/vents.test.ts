// The One from the Vents (mechanics/cage/foes/vents.ts): every card that frightens it adds to its push.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const SCARES = ["surprise", "surprise", "surprise", "over_shoulder", "encore"] as const;
/** Its push without its panic. */
const own = (f: FoeFight): number => lineOf(f, 0).push - lineOf(f, 0).panic;

describe("the One from the Vents", () => {
  it.each([[false, [12, 14, 16, 18]], [true, [12, 15, 18, 21]]] as const)("each card that frightens it adds 2 to its push while it is loose, 3 on Hard (hard %s)", (hard, pushes) => {
    let f = foeFight(["vents"], SCARES, { hard });
    const seen = [own(f)];
    for (const i of [0, 1, 2]) seen.push(own((f = playIn(f, i, 0))));
    expect(seen).toEqual(pushes);
  });

  it("a card counts once however often it hits, a noise alone counts, and one that frightens nothing does not", () => {
    const f = foeFight(["vents", "masked"], [...SCARES, "put_up_bars"]);
    expect(own(playIn(f, 3, 0))).toBe(14);
    // It says so once a card, by what it adds.
    expect(playIn(f, 3, 0).signs).toEqual([{ foe: f.things[0], kind: "swells", on: { thing: f.things[0] }, n: 2 }]);
    expect(playIn(f, 5).signs).toEqual([]);
    expect(own(playIn(f, 4))).toBe(14);
    // Aimed at another, its noise reaches this one.
    expect(own(playIn(f, 0, 1))).toBe(14);
    expect(own(playIn(f, 5))).toBe(12);
  });

  it("the card that runs it in counts, and so does a noise it hears in the cage", () => {
    const f = foeFight([{ key: "vents", fright: 36 }, "masked"], SCARES, { hard: true });
    const inside = playIn(f, 0, 0);
    expect(cageIn(inside.s, inside.game).inCage).toEqual([f.things[0]]);
    expect(own(inside)).toBe(15);
    const loud = playIn(inside, 4);
    expect([own(loud), viewOf(loud).push]).toEqual([18, lineOf(loud, 0).push]);
    expect(lineOf(loud, 0).panic).toBeGreaterThan(lineOf(inside, 0).panic);
  });

  it("Creeped Out does not count, though it lands with a card", () => {
    const f = foeFight(["vents"], ["put_up_bars"], { before: (es, c) => void (c.fam = { ...c.fam, dread: { creep: { [String(es.enc.enemies[0]!.uid)]: { none: 5 } }, haunt: [], contagion: [], onDoor: [], doubleTick: [] } }) });
    const after = playIn(f, 0);
    expect(lineOf(after, 0).fright).toBeGreaterThan(0);
    expect(own(after)).toBe(12);
  });

  it("a burst puts it back to its own push", () => {
    const f = playIn(foeFight([{ key: "vents", fright: 36 }, "security"], SCARES), 0, 0);
    const turn = asShown(f);
    expect(turn.does).toBe("burst");
    expect(own(turn.after)).toBe(12);
  });

  it("the door is judged on what it has gathered: three small scares ask six more bars than one of their size", () => {
    const row = (fright: number): readonly ThingPut[] => [{ key: "vents", fright }, "security"];
    const many = [0, 1, 2].reduce((f, i) => playIn(f, i, 0), foeFight(row(22), SCARES, { bars: 17 }));
    expect([lineOf(many, 0).panic, viewOf(many).push, asShown(many).does]).toEqual([0, 18, "burst"]);
    const one = playIn(foeFight(row(34), SCARES, { bars: 17 }), 0, 0);
    expect([lineOf(one, 0).panic, viewOf(one).push, asShown(one).does]).toEqual([0, 14, "shut"]);
  });

  it("says its question with its own number", () => {
    expect([false, true].map((hard) => lineOf(foeFight(["vents"], [], { hard }), 0).foe?.says)).toEqual([
      "Every card that frightens it makes it swell: in the cage it pushes 2 harder for each.",
      "Every card that frightens it makes it swell: in the cage it pushes 3 harder for each.",
    ]);
  });
});
