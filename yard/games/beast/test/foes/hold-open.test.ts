// The two shared operations that move his things off the board and back (mechanics/cage/foes; 2026-12-22): a thing takes
// cards of his, and a cell is burned open. For made-up questions put on two things that no fight deals.

import { afterEach, describe, expect, it } from "vitest";
import type { Foe } from "../../mechanics/cage/foes/foe.ts";
import { FOES } from "../../mechanics/cage/foes/index.ts";
import { heldBack, usedUp } from "../../mechanics/cage/box.ts";
import { caughtInRun } from "../../mechanics/cage/ops/build.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, press } from "../helpers/foe-fight.ts";

const table = FOES as Record<string, Foe>;
const says = (): string => "A made-up question.";
afterEach(() => {
  delete table["eyes"];
  delete table["monitor"];
});
const handOf = (f: FoeFight): number[] => read(f.s, f.game).enc.piles.hand.map((h) => h.uid as number);

describe("takes his card", () => {
  /** It takes all but the first card dealt, and whatever he draws past two. */
  const net: Foe = {
    says,
    starts: (x) => x.take(x.port.hand().slice(1).map((c) => c.uid)),
    drew: (x) => x.take(x.port.hand().slice(2).map((c) => c.uid)),
    at: { ran: (x, p) => void (p.mine && x.giveBack()) },
  };

  it("a card it holds is in no pile of his and not used up, and the line of the thing names it", () => {
    table["eyes"] = net;
    const f = foeFight(["eyes", "monitor"], ["found_you", "duck", "encore"]);
    const es = read(f.s, f.game);
    expect(handOf(f)).toEqual([f.hand[0]]);
    expect(lineOf(f, 0).foe?.holds).toEqual([f.hand[1], f.hand[2]]);
    expect([heldBack(es), usedUp(es)]).toEqual([[f.hand[1], f.hand[2]], []]);
  });

  it("comes back to his hand the moment it gives it, and as the thing is shut in", () => {
    table["eyes"] = net;
    const f = foeFight([{ key: "eyes", fright: 28 }, "monitor"], ["found_you", "duck", "encore"]);
    const ran = playIn(f, 0, 0);
    expect([...handOf(ran)].sort()).toEqual([f.hand[1], f.hand[2]].sort());
    expect(lineOf(ran, 0).foe?.holds).toBeUndefined();
    delete table["eyes"];
    table["eyes"] = { says, starts: net.starts! };
    const shut = press(foeFight([{ key: "eyes", in: true }, "monitor"], ["duck", "encore"], { bars: 40 }));
    expect(heldBack(read(shut.after.s, f.game))).toEqual([]);
  });

  it("a card drawn with the hand full of what it leaves him goes to it", () => {
    table["eyes"] = net;
    const f = foeFight(["eyes", "monitor"], ["encore"], { pile: ["duck", "duck", "duck", "duck", "duck", "duck"] });
    expect(handOf(playIn(f, 0))).toHaveLength(1);
    const more = foeFight(["eyes", "monitor"], ["head_count"], { pile: ["duck", "duck", "duck", "duck", "duck", "duck"] });
    const after = playIn(more, 0);
    expect(handOf(after).length + (lineOf(after, 0).foe?.holds?.length ?? 0)).toBeGreaterThan(0);
    expect(handOf(after).length).toBeLessThanOrEqual(2);
  });

  it("goes on lying with it overnight", () => {
    table["eyes"] = { says, starts: (x) => void (x.me.holds === undefined && x.take(x.port.hand().slice(1).map((c) => c.uid))) };
    const f = foeFight(["eyes", "monitor"], ["duck", "encore"]);
    const next = asShown(f).after;
    expect(lineOf(next, 0).foe?.holds).toEqual([f.hand[1]]);
    expect(handOf(next)).not.toContain(f.hand[1]);
  });
});

describe("opens a cell", () => {
  const burner: Foe = { says, acts: (x) => x.kit.openCell() !== null };

  it("the last cell is one no more, and what was in it is loose at half its nerve and makes no move that turn", () => {
    table["eyes"] = burner;
    const f = foeFight(["eyes", { key: "monitor", in: true, panic: 6 }], [], { bars: 40 });
    const turn = asShown(f);
    const c = cageIn(turn.after.s, turn.after.game);
    expect([c.cells, c.inCage, turn.lost]).toEqual([[], [], 0]);
    const es = read(turn.after.s, turn.after.game);
    expect(es.enc.enemies.map((e) => e.enemy)).toEqual(["beast_eyes", "beast_monitor"]);
    expect(es.enc.defeated).toEqual([]);
    const back = lineOf({ ...turn.after, things: es.enc.enemies.map((e) => e.uid as number) }, 1);
    expect([back.fright, back.panic, back.marks]).toEqual([17, 0, []]);
    // The run has counted it as shut in, once.
    expect(caughtInRun(c)).toBe(1);
  });

  it("with no cell it makes its own move", () => {
    table["eyes"] = burner;
    expect(asShown(foeFight(["eyes"])).lost).toBeGreaterThan(0);
  });
});
