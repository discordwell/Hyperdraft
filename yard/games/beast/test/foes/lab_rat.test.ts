// The Forget-Me-Not (mechanics/cage/foes/lab_rat.ts): as his turn ends one still loose forgets all the Fright on it.

import { afterEach, describe, expect, it } from "vitest";
import type { Foe } from "../../mechanics/cage/foes/foe.ts";
import { FOES } from "../../mechanics/cage/foes/index.ts";
import { creepOf } from "../../mechanics/cage/ops/dread.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { cageIn, frightOf, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight, i: number): number => frightOf(f.s, thingAt(f.s, i, f.game), f.game);
const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const table = FOES as Record<string, Foe>;
afterEach(() => void delete table["monitor"]);

describe("the Forget-Me-Not", () => {
  it.each([false, true])("forgets all the Fright on it as his turn ends, each its own (hard %s)", (hard) => {
    const f = foeFight([{ key: "lab_rat", fright: 9 }, { key: "lab_rat", fright: 2 }, { key: "monitor", fright: 5 }], ["encore"], { hard });
    const g = playIn(f, 0);
    expect([[0, 1, 2].map((i) => fright(g, i)), g.signs]).toEqual([[12, 5, 8], []]);
    const turn = asShown(g);
    expect(turn.signs).toEqual([0, 1].map((i) => ({ foe: f.things[i], kind: "forgets", on: { thing: f.things[i] }, n: [12, 5][i] })));
    expect(turn.said[0]).toMatch(/^Forget-Me-Not \d takes his shot and forgets: the 12 Fright on him is gone\.$/);
    expect([0, 1, 2].map((i) => fright(turn.after, i))).toEqual([0, 0, 8]);
  });

  it("does not mind who runs in, and one in the cage forgets nothing and is shut in", () => {
    const f = foeFight([{ key: "lab_rat", fright: 9 }, { key: "lab_rat", fright: 10 }, "monitor"], ["surprise"], { bars: 20 });
    // Surprise! gives the second 5, and its Loud 1 lands on all three.
    const g = playIn(f, 0, 1);
    expect([inside(g), fright(g, 0), g.signs]).toEqual([[1], 10, []]);
    const turn = asShown(g);
    expect([turn.does, turn.heads, turn.signs.map((s) => [s.foe, s.n])]).toEqual(["shut", 1, [[f.things[0], 10]]]);
  });

  it("one that bursts out keeps its half until his next turn ends", () => {
    const burst = asShown(foeFight([{ key: "lab_rat", in: true }, "monitor"]));
    expect([burst.does, fright(burst.after, 0), burst.signs]).toEqual(["burst", 7, []]);
    const next = asShown(burst.after);
    expect([fright(next.after, 0), next.signs.map((s) => s.n)]).toEqual([0, [7]]);
  });

  it("one with no Fright says nothing", () => {
    expect(asShown(foeFight(["lab_rat", "monitor"])).signs).toEqual([]);
  });

  it("keeps the marks on it, Creeped Out too", () => {
    const f = foeFight([{ key: "lab_rat", fright: 9 }, "monitor"], [], {
      before: (es, c) => {
        const uid = es.enc.enemies[0]!.uid;
        c.spooked.push(uid);
        famOf(c, "dread").creep = { [String(uid)]: { none: 4 } };
      },
    });
    const { after } = asShown(f);
    expect([fright(after, 0), lineOf(after, 0).marks.map((m) => m.id), creepOf(cageIn(after.s, after.game), f.things[0]!)]).toEqual([0, lineOf(f, 0).marks.map((m) => m.id), 4]);
    expect(lineOf(after, 0).marks).not.toHaveLength(0);
  });

  it("forgets once what is typed has landed, so the typing can still bring it in", () => {
    const typed = (on: number) => asShown(playIn(foeFight(["typewriter", { key: "lab_rat", fright: on }, "monitor"], ["encore"], { bars: 40 }), 0));
    expect(typed(5).signs.map((s) => [s.kind, s.n])).toEqual([["types", 3], ["forgets", 11]]);
    const near = typed(8);
    expect([near.signs.map((s) => s.kind), near.does, near.heads]).toEqual([["types"], "shut", 1]);
  });

  it("one kept out of the cage at its nerve forgets its panic with the rest", () => {
    table["monitor"] = { says: () => "A made-up question.", waits: (x, th) => !x.inside && th.uid !== x.uid };
    const g = playIn(foeFight([{ key: "lab_rat", fright: 12 }, "monitor"], ["encore"]), 0);
    expect([inside(g), fright(g, 0)]).toEqual([[], 15]);
    const turn = asShown(g);
    expect([fright(turn.after, 0), turn.signs.map((s) => s.n), cageIn(turn.after.s, turn.after.game).panic]).toEqual([0, [15], {}]);
  });
});
