// The Quiet Thing (mechanics/cage/foes/quiet.ts): it eats his noise on its own side of the bars.

import { describe, expect, it } from "vitest";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const frights = (f: FoeFight): number[] => f.things.map((_, i) => lineOf(f, i).fright);
/** The Quiet Thing, loose or in the cage, with one thing on each side of the bars. */
const room = (inside: boolean): ThingPut[] => [inside ? { key: "quiet", in: true } : "quiet", "vents", { key: "clerk", in: true }];

describe("the Quiet Thing", () => {
  it("nerve 24, push 9: loose, nothing loose hears his noise, itself included, and the cage does", () => {
    const f = foeFight(room(false), ["encore"]);
    expect(lineOf(f, 0)).toMatchObject({ nerve: 24, push: 9 });
    const g = playIn(f, 0);
    const landed = cageIn(g.s, g.game).sound!.landed;
    expect(landed).toBeGreaterThan(0);
    expect(frights(g)).toEqual([0, 0, 12 + landed]);
    expect(g.signs).toEqual([{ foe: f.things[0], kind: "eatsOutside", on: { thing: f.things[0] }, n: landed }]);
    expect(g.said).toEqual(["The Quiet Thing eats the noise, so nothing loose hears it."]);
  });

  it("in the cage, nothing in there hears it, and everything loose does", () => {
    const f = foeFight(room(true), ["encore"]);
    const g = playIn(f, 0);
    const landed = cageIn(g.s, g.game).sound!.landed;
    expect(frights(g)).toEqual([24, landed, 12]);
    expect(viewOf(g).push).toBe(9 + 4);
    expect(g.signs.map((x) => x.kind)).toEqual(["eatsInside"]);
  });

  it("an aimed card's own Fright lands on it and only its noise is eaten, and the card that runs it in is eaten outside", () => {
    const g = playIn(foeFight(["quiet", "vents"], ["surprise"]), 0, 0);
    expect(frights(g)).toEqual([5, 0]);
    const ran = playIn(foeFight([{ key: "quiet", fright: 23 }, "vents"], ["surprise", "encore"]), 0, 0);
    expect([cageIn(ran.s, ran.game).inCage.length, frights(ran)]).toEqual([1, [28, 0]]);
    const landed = lineOf(playIn(ran, 1), 1).fright;
    expect(landed).toBeGreaterThan(0);
    expect(lineOf(playIn(ran, 1), 0).fright).toBe(28);
  });

  it("a card's Loud still counts in the turn's, and Fright on everything loose that is no noise lands", () => {
    const loud = playIn(foeFight(["quiet", "vents"], ["lights_out"]), 0);
    expect(cageIn(loud.s, loud.game).noise).toBeGreaterThan(0);
    const chalk = playIn(foeFight(["quiet", "vents"], ["duck"], { before: (_es, c) => void (c.chalk.ready = 3) }), 0);
    expect(frights(chalk)).toEqual([3, 3]);
  });

  it("with Earplugs on and nothing eaten in the cage it says nothing", () => {
    expect(playIn(foeFight(room(true), ["encore"], { trophies: ["earplugs"] }), 0).signs).toEqual([]);
  });

  it("and so behind Wall of Sound, and in the cage while one that is loose alone hears him", () => {
    expect(playIn(playIn(foeFight(room(true), ["wall_of_sound", "encore"]), 0), 1).signs).toEqual([]);
    expect(playIn(playIn(foeFight(room(true), ["louder", "encore"]), 0, 1), 1).signs).toEqual([]);
  });

  it("it no longer mends: Eat the Noise hits 4 and Hush 9, and its Fright stays", () => {
    const f = foeFight([{ key: "quiet", fright: 10 }]);
    const one = asShown(f);
    expect([one.lost, lineOf(one.after, 0).fright]).toEqual([4, 10]);
    const two = asShown(one.after);
    expect([two.lost, lineOf(two.after, 0).fright]).toEqual([9, 10]);
  });
});
