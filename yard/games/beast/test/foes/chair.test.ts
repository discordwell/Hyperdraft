// The Office Chair (mechanics/cage/foes/chair.ts): Fright past its nerve of 8 rolls on to the next loose thing behind it,
// or the nearest in front, and it never has panic.

import { describe, expect, it } from "vitest";
import { HARD_PUSH } from "../../content/hard.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { cageIn, frightOf, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight): number[] => f.things.map((_, i) => frightOf(f.s, thingAt(f.s, i, f.game), f.game));
/** Where each thing's Fright stands after one card, on the thing given. */
const after = (row: readonly ThingPut[], card: Parameters<typeof foeFight>[1], on: number | null, opts: FoeFightOpts = {}): number[] => fright(playIn(foeFight(row, card, opts), 0, on));

describe("the Office Chair", () => {
  it("rolls what is past its nerve on to the next loose thing behind it, and never panics", () => {
    const f = foeFight(["monitor", { key: "chair", fright: 3 }, "monitor", "monitor"], ["over_shoulder"], { hard: true });
    const g = playIn(f, 0, 1);
    // Two hits of 4, and Loud 1 on everything: the noise that is past its nerve rolls too.
    expect(fright(g)).toEqual([1, 8, 5, 1]);
    expect(g.signs).toEqual([{ foe: f.things[1], kind: "rolls", on: { thing: f.things[2] }, n: 4 }]);
    expect(playIn(foeFight([{ key: "chair", fright: 3 }, "monitor"], ["over_shoulder"]), 0, 0).said[0]).toBe("Office Chair rolls 4 Fright on to The Hall Monitor.");
    expect([cageIn(g.s, g.game).inCage, lineOf(g, 1).panic]).toEqual([[f.things[1]], 0]);
    asShown(g);
  });

  it("rolls to the nearest in front if nobody is behind, and with nobody loose it is gone", () => {
    expect(after(["monitor", "monitor", { key: "chair", fright: 3 }], ["over_shoulder"], 2)).toEqual([1, 5, 8]);
    expect(after([{ key: "monitor", in: true }, { key: "chair", fright: 3 }], ["over_shoulder"], 1)).toEqual([35, 8]);
  });

  it("in the cage it does the same from its place in the row: his noise rolls off it", () => {
    const f = foeFight(["monitor", { key: "chair", in: true }, "monitor"], ["encore"], { hard: true, bars: 3 + HARD_PUSH[1] });
    const g = playIn(f, 0);
    expect([fright(g), viewOf(g).push]).toEqual([[3, 8, 6], 3 + HARD_PUSH[1]]);
    expect(asShown(g).does).toBe("shut");
  });

  it("rolls off what a typewriter types too, and shows it before the turn ends", () => {
    const f = playIn(foeFight([{ key: "chair", in: true }, "monitor", "typewriter"], ["encore"], { bars: 3 }), 0);
    const end = asShown(f);
    expect(end.signs.filter((x) => x.kind === "rolls")).toEqual([{ foe: f.things[0], kind: "rolls", on: { thing: f.things[1] }, n: 3 }]);
  });

  it("two chairs do not throw the same Fright to and fro", () => {
    // The first gives the second 7, which keeps 2 of them, and the rest goes on past both.
    expect(after([{ key: "chair", fright: 7 }, { key: "chair", fright: 6 }, "monitor"], ["over_shoulder"], 0)).toEqual([8, 8, 1 + 1 + 1 + 5]);
    expect(after([{ key: "chair", fright: 7 }, { key: "chair", fright: 6 }], ["over_shoulder"], 0)).toEqual([8, 8]);
  });

  it("what rolls on is the same card's: a thing one card gives only so much takes no more of it", () => {
    expect(after([{ key: "chair", fright: 7 }, "pole"], ["jump_scare"], 0, { hard: true })).toEqual([8, 5]);
    // Creeped Out's is no card's, and comes on top.
    const creeped = after([{ key: "chair", fright: 7 }, "pole"], ["jump_scare"], 0, { hard: true, before: (es, c) => void (famOf(c, "dread").creep = { [String(es.enc.enemies[0]!.uid)]: { none: 4 } }) });
    expect(creeped).toEqual([8, 9]);
  });

  it("rolls before a card that sends its spare Fright somewhere, and it lands once", () => {
    // Surprise!+ gives what is past a nerve to the thing furthest from its own, the monitor at the back. Its Loud 1 rolls off the chair too.
    const row: readonly ThingPut[] = [{ key: "chair", fright: 7 }, { key: "monitor", fright: 20 }, "monitor"];
    const g = playIn(foeFight(row, [["surprise", 1]]), 0, 0);
    expect([fright(g), g.signs]).toEqual([[8, 20 + 7 + 1 + 1, 1], [{ foe: g.things[0], kind: "rolls", on: { thing: g.things[1] }, n: 7 + 1 }]]);
    // Two chairs do not send it to and fro.
    expect(after([{ key: "chair", fright: 7 }, { key: "chair", fright: 8, in: true }, { key: "chair", fright: 7 }], [["surprise", 1]], 0)).toEqual([8, 8, 8]);
  });

  it("under Found Footage its roll goes first too, and Night Light has nothing of it", () => {
    for (const trophy of ["found_footage", "night_light"] as const) {
      const f = foeFight([{ key: "monitor", fright: 33 }, { key: "chair", fright: 7 }, "monitor"], ["duck"], { trophies: [trophy], before: (es, c) => void (famOf(c, "dread").creep = { [String(es.enc.enemies[1]!.uid)]: { none: 4 } }) });
      const g = playIn(f, 0);
      expect([trophy, fright(g), g.signs.map((x) => x.n)]).toEqual([trophy, [33, 8, 3], [3]]);
    }
  });

  it("a noise that makes no panic does not roll", () => {
    const f = foeFight([{ key: "chair", fright: 7 }, "monitor"], [["lights_out", 1]]);
    const g = playIn(f, 0);
    const loud = fright(g)[1]!;
    expect([fright(g)[0], g.signs]).toEqual([8, []]);
    expect(fright(playIn(foeFight([{ key: "chair", fright: 7 }, "monitor"], ["lights_out"]), 0))[1]).toBeGreaterThan(loud);
  });

  it("under Cut to Black nothing gets past, so nothing rolls", () => {
    const f = playIn(foeFight([{ key: "chair", fright: 3 }, "monitor"], ["cut_to_black", "over_shoulder"]), 0);
    const g = playIn(f, 1, 0);
    expect([fright(g)[0], g.signs]).toEqual([7, []]);
  });

  it("says so in one sentence", () => {
    expect(lineOf(foeFight(["chair"]), 0).foe?.says).toBe("Fright past what it breaks at is no extra push: it rolls on to the next thing in the row.");
  });
});
