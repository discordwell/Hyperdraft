// The Lab Rat (mechanics/cage/foes/lab_rat.ts): what runs in ahead of it takes the Fright on it away.

import { afterEach, describe, expect, it } from "vitest";
import type { Foe } from "../../mechanics/cage/foes/foe.ts";
import { FOES } from "../../mechanics/cage/foes/index.ts";
import { cageIn, frightOf, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight, i: number): number => frightOf(f.s, thingAt(f.s, i, f.game), f.game);
const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const table = FOES as Record<string, Foe>;
afterEach(() => void delete table["monitor"]);

describe("the Lab Rat", () => {
  it.each([false, true])("loses all the Fright on it the moment another runs in (hard %s)", (hard) => {
    const f = foeFight([{ key: "lab_rat", fright: 9 }, { key: "lab_rat", fright: 10 }, "monitor"], ["surprise"], { hard });
    // Surprise! gives the second 5, and its Loud 1 lands on all three.
    const g = playIn(f, 0, 1);
    expect([inside(g), fright(g, 0), fright(g, 1), fright(g, 2)]).toEqual([[1], 0, 16, 1]);
    expect(g.signs).toEqual([{ foe: f.things[0], kind: "forgets", on: { thing: f.things[0] }, n: 10 }]);
    expect(g.said[0]).toMatch(/^Lab Rat \d forgets: the 10 Fright on it is gone\.$/);
  });

  it("those whose nerve goes on the same card run in together, and none forgets", () => {
    const g = playIn(foeFight([{ key: "lab_rat", fright: 11 }, { key: "lab_rat", fright: 12 }, { key: "lab_rat", fright: 11 }], ["encore"]), 0);
    expect([inside(g), g.signs, [0, 1, 2].map((i) => fright(g, i))]).toEqual([[0, 1, 2], [], [14, 15, 14]]);
  });

  it("one in the cage forgets nothing, one with no Fright says nothing, and a card that runs nothing in takes nothing", () => {
    const f = foeFight([{ key: "lab_rat", in: true, panic: 3 }, "lab_rat", { key: "monitor", fright: 33 }], ["found_you", "put_up_bars"]);
    const g = playIn(f, 1);
    expect([fright(g, 0), g.signs]).toEqual([17, []]);
    // Found You! is Loud 2: the loose rat has its 2 when the monitor runs in.
    const h = playIn(f, 0, 2);
    expect([inside(h), fright(h, 0), fright(h, 1), h.signs.map((s) => s.n)]).toEqual([[0, 2], 19, 0, [2]]);
  });

  it("keeps the marks on it", () => {
    const f = foeFight([{ key: "lab_rat", fright: 9 }, { key: "monitor", fright: 33 }], ["surprise"], { before: (es, c) => void c.spooked.push(es.enc.enemies[0]!.uid) });
    const g = playIn(f, 0, 1);
    expect([fright(g, 0), lineOf(g, 0).marks.map((m) => m.id)]).toEqual([0, lineOf(f, 0).marks.map((m) => m.id)]);
    expect(lineOf(g, 0).marks).not.toHaveLength(0);
  });

  it("Everybody Back In's echo lands after it has forgotten, and what the echo runs in makes it forget again", () => {
    const row = [{ key: "lab_rat", fright: 9 }, { key: "monitor", fright: 33 }] as const;
    const echo = (share: number) => foeFight(row, ["surprise"], { before: (_es, c) => void (c.powers.echo = share) });
    // Half of the monitor's 34 is past a rat's nerve: it forgets its 10, then runs in on the echo's 17.
    const g = playIn(echo(50), 0, 1);
    expect([inside(g), g.signs.map((s) => s.n), fright(g, 0)]).toEqual([[1, 0], [10], 17]);
    const small = playIn(echo(20), 0, 1);
    expect([inside(small), fright(small, 0)]).toEqual([[1], 6]);
  });

  it("a typed noise that runs something in does the same, and so does a thing that walks in", () => {
    const typed = playIn(foeFight(["typewriter", { key: "lab_rat", fright: 6 }, { key: "monitor", fright: 30 }], ["encore"], { bars: 40 }), 0);
    expect(inside(typed)).toEqual([]);
    const turn = asShown(typed);
    expect(turn.signs.map((s) => [s.kind, s.n])).toEqual([["types", 3], ["forgets", 12]]);
    expect(fright(turn.after, 1)).toBe(0);
    table["monitor"] = { says: () => "A made-up question.", walks: (x) => void x.kit.goIn(x.uid) };
    const walked = asShown(foeFight([{ key: "lab_rat", fright: 6 }, "monitor"], [], { bars: 40 }));
    expect([walked.signs.map((s) => [s.kind, s.n]), walked.heads, fright(walked.after, 0)]).toEqual([[["forgets", 6]], 1, 0]);
  });

  it("a rat held out of the cage loses the panic past its nerve with the rest", () => {
    table["monitor"] = { says: () => "A made-up question.", waits: (x, th) => !x.inside && th.uid !== x.uid };
    const f = foeFight([{ key: "lab_rat", fright: 12 }, { key: "monitor", fright: 32 }], ["encore", "surprise"]);
    const held = playIn(f, 0);
    // The monitor has run in on it, and the rat, held till then, right behind it.
    expect([inside(held), held.signs]).toEqual([[1, 0], []]);
    // It holds the rat alone, and a clerk runs in past them both.
    table["monitor"] = { says: () => "A made-up question.", waits: (x, th) => !x.inside && th.uid < x.uid };
    const g = playIn(foeFight([{ key: "lab_rat", fright: 12 }, "monitor", { key: "clerk", fright: 11 }], ["encore"]), 0);
    expect([inside(g), fright(g, 0), cageIn(g.s, g.game).panic[String(g.things[0])], g.signs.map((s) => s.n)]).toEqual([[2], 0, undefined, [15]]);
  });
});
