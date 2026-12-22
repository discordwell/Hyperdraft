// The Typewriter (mechanics/cage/foes/typewriter.ts): his loudest card's noise lands again as his turn ends.

import { describe, expect, it } from "vitest";
import { atTheDoor } from "../../mechanics/cage/foes/forecast.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { CageState } from "../../mechanics/types.ts";
import { cageIn, frightOf, read, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const cageOf = (f: FoeFight): CageState => cageIn(f.s, f.game);
const fright = (f: FoeFight, i: number): number => frightOf(f.s, thingAt(f.s, i, f.game), f.game);
const panic = (f: FoeFight, i: number): number => cageOf(f).panic[String(f.things[i])] ?? 0;
/** The cage as the door will judge it. */
const atDoor = (f: FoeFight): CageState => atTheDoor(read(f.s, f.game)).enc.mech![CAGE] as unknown as CageState;

describe("the Typewriter", () => {
  it.each([false, true])("each loose one lands his loudest card's noise once more, on everything (hard %s)", (hard) => {
    const f = playIn(playIn(foeFight(["typewriter", "typewriter", "security"], ["surprise", "encore"], { hard }), 1), 0, 2);
    // Encore is Loud 3; Surprise! is Loud 1 and gives the guard 5.
    expect([0, 1, 2].map((i) => fright(f, i))).toEqual([4, 4, 9]);
    const turn = asShown(f);
    expect(turn.signs).toEqual([0, 1].map((i) => ({ foe: f.things[i], kind: "types", on: { card: f.hand[1] }, n: 3 })));
    expect(turn.said[0]).toMatch(/^Typewriter \d types Encore, and its noise lands again: Loud 3\.$/);
    expect([0, 1, 2].map((i) => fright(turn.after, i))).toEqual([10, 10, 15]);
  });

  it("what it scares runs in before the next one types, and the door is judged after it", () => {
    const row = [{ key: "typewriter", fright: 8 }, { key: "typewriter", fright: 6 }, "security"] as const;
    const f = playIn(foeFight(row, ["encore"], { bars: 10 }), 0);
    expect([fright(f, 0), fright(f, 1), cageOf(f).inCage]).toEqual([11, 9, []]);
    // The first types itself in with 2 panic and the second with none: 5 and 2, and 5.
    expect(viewOf(f).door).toMatchObject({ press: "burst", short: 2, then: { push: 12, inside: [f.things[0], f.things[1]] } });
    const turn = asShown(f);
    expect(turn.signs.map((x) => x.foe)).toEqual([f.things[0]]);
    expect(turn.does).toBe("burst");
    const shut = asShown(playIn(foeFight(row, ["encore"], { bars: 12 }), 0));
    expect([shut.does, shut.heads]).toEqual(["shut", 2]);
  });

  it("on a tie types the first, and with no sound made types nothing", () => {
    const two = playIn(playIn(foeFight(["typewriter", "security"], ["encore", "encore"]), 1), 0);
    expect(asShown(two).signs.map((x) => x.on)).toEqual([{ card: two.hand[1] }]);
    const quiet = asShown(playIn(foeFight(["typewriter", "security"], ["duck"]), 0));
    expect([quiet.signs, fright(quiet.after, 1)]).toEqual([[], 0]);
    // The turn before is no part of it.
    const later = asShown(playIn(foeFight(["typewriter", "security"], ["encore"]), 0)).after;
    expect(asShown(later).signs).toEqual([]);
  });

  it("types nothing in the cage", () => {
    const f = playIn(foeFight([{ key: "typewriter", in: true }, "security"], ["encore"], { bars: 8 }), 0);
    const turn = asShown(f);
    expect([turn.signs, turn.does, fright(turn.after, 0)]).toEqual([[], "shut", 3]);
  });

  it("panics what is in the cage, and a door he holds is priced with it", () => {
    const f = playIn(foeFight(["typewriter", { key: "security", in: true }], ["encore"], { bars: 8 }), 0);
    expect(panic(f, 1)).toBe(3);
    expect(viewOf(f).door).toMatchObject({ short: 6, hold: 12 });
    expect(asShown(f, "hold").does).toBe("shut");
  });

  it("a Spooked thing hears it twice", () => {
    const f = playIn(foeFight(["typewriter", "security"], ["encore"], { before: (es, c) => void c.spooked.push(es.enc.enemies[1]!.uid) }), 0);
    const was = fright(f, 1);
    expect([was, fright(asShown(f).after, 1)]).toEqual([6, 12]);
  });

  it("makes no panic where the card's own noise makes none", () => {
    const f = playIn(foeFight(["typewriter", { key: "security", in: true }], [["lights_out", 1]], { bars: 13 }), 0);
    expect(panic(f, 1)).toBe(0);
    // It scares the machine itself in as well, and neither has panic: 5 and 8.
    const turn = asShown(f);
    expect([turn.signs.map((x) => x.n), turn.does, turn.heads]).toEqual([[7], "shut", 2]);
  });

  it("lands as loud as it landed: nothing raises it again, and it is no big noise and no sound of the turn", () => {
    const f = playIn(foeFight(["typewriter", "security"], ["lights_out"], { before: (_es, c) => void (c.louder = 1) }), 0);
    expect(fright(f, 1)).toBe(10);
    const now = cageOf(f);
    const then = atDoor(f);
    expect([then.noise, then.bigPlayed, then.sound]).toEqual([now.noise, now.bigPlayed, now.sound]);
    const turn = asShown(f);
    expect([turn.signs.map((x) => x.n), fright(turn.after, 1)]).toEqual([[10], 20]);
  });

  it("counts his cards no more", () => {
    let f: FoeFight = foeFight(["typewriter", "security"], Array.from({ length: 8 }, () => "put_up_bars" as const));
    for (let i = 0; i < 8; i++) f = playIn(f, i);
    expect([viewOf(f).own, lineOf(f, 0).marks]).toEqual([0, []]);
  });
});
