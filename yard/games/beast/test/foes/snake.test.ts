// SCP-8647, the Snake of Doors (mechanics/cage/foes/snake.ts): once a fight the last cell shut comes open again.

import { describe, expect, it } from "vitest";
import { projectView } from "../../../../packages/core/src/index.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const cage = (f: FoeFight) => cageIn(f.s, f.game);
const small: ThingPut = { key: "brass", in: true };
/** The move each thing on the board shows, by its name. */
const shows = (f: FoeFight): (string | undefined)[] => {
  const es = read(f.s, f.game);
  return es.enc.enemies.map((e) => es.game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent?.action)?.name);
};
const kinds = (f: { readonly signs: readonly { readonly kind: string; readonly on: object }[] }) => f.signs.map((s) => [s.kind, s.on]);

describe("SCP-8647, the Snake of Doors", () => {
  it("burns the cell shut as the turn ends with the move he makes then: 6, and what was in it is back at half its nerve", () => {
    const turn = asShown(foeFight(["snake", small], [], { bars: 20 }));
    expect([kinds(turn), turn.said, turn.lost]).toEqual([[["burns", { cell: 0 }]], ["SCP-8647 opens the last cell you shut."], 6]);
    expect(cage(turn.after).cells).toEqual([]);
    expect(projectView(turn.after.s).encounter!.caged, "nobody is shut in now").toBeUndefined();
    const back = read(turn.after.s, turn.after.game).enc.enemies[1]!;
    expect([back.enemy, back.maxHp - back.hp]).toEqual(["beast_a2_brass", 4]);
  });

  it("shows it from the moment a door shuts, and has gas for one", () => {
    const f = foeFight(["snake", small, "kennel_dog"], ["slam", "duck"], { bars: 20 });
    expect(shows(f)[0]).toBe("Slam, Slam");
    const shut = playIn(f, 0);
    expect([cage(shut).cells.length, shows(shut)[0]]).toEqual([1, "Come Unlocked"]);
    const after = asShown(shut).after;
    expect([cage(after).cells.length, shows(after)[0]]).toEqual([0, "Every Door at Once"]);
    expect(lineOf(after, 0).foe?.says).toBe("It has opened its one cell, so it opens no more.");
  });

  it("with no cell he makes his own moves and keeps the gas, and a prize puts the burning off", () => {
    const f = foeFight(["snake"], []);
    const quiet = asShown(f);
    expect([quiet.lost, quiet.signs, lineOf(quiet.after, 0).foe?.spent]).toEqual([10, [], undefined]);
    const held = foeFight(["snake", small], [], { bars: 20, before: (es) => void (es.enc.enemies[0]!.intent!.hesitate = true) });
    const next = asShown(held).after;
    expect([cage(next).cells.length, shows(next)[0]]).toEqual([1, "Come Unlocked"]);
  });

  it("two of them burn the last cell, then the one before it, and with one cell the second keeps his gas", () => {
    const one = foeFight(["snake", "snake", small, "kennel_dog"], ["slam", "duck"], { bars: 20 });
    const slammed = playIn(one, 0);
    expect(shows(slammed).slice(0, 2)).toEqual(["Come Unlocked", "Slam, Slam"]);
    const cells = foeFight(["snake", "snake", small], [], {
      bars: 20,
      before: (_es, c) => void c.cells.push({ heads: 1, kinds: ["beast_a2_grub"], classes: ["safe"], row: 0, hundred: false }),
    });
    const both = asShown(cells);
    expect([kinds(both), cage(both.after).cells, both.lost]).toEqual([[["burns", { cell: 1 }], ["burns", { cell: 0 }]], [], 12]);
  });

  // Regression (2026-12-22): a prize on the one in front left the second showing his own move, with a cell there to burn.
  it("a prize on the first leaves the one cell to the second, who shows it at once", () => {
    const f = foeFight(["snake", "snake", "kennel_dog"], ["prize"], { before: (_es, c) => void c.cells.push({ heads: 1, kinds: ["beast_a2_grub"], classes: ["safe"], row: 0, hundred: false }) });
    const given = playIn(f, 0, 0);
    expect(shows(given)[1]).toBe("Come Unlocked");
    expect(kinds(asShown(given))).toEqual([["burns", { cell: 0 }]]);
  });

  it("one who comes out of a cell has no gas", () => {
    const after = asShown(foeFight(["snake", { key: "snake", in: true }], [], { bars: 20 })).after;
    expect(read(after.s, after.game).enc.enemies.map((e) => cage(after).foes?.[e.uid as number]?.spent)).toEqual([true, true]);
  });
});
