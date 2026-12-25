// The great ships of act 2 as they are on Hard (asked for so, 2026-12-24), played.

import { describe, expect, it } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight, Foe } from "../client/fight/seam.ts";
import { lastOfRow, PANE, PANES, ROW } from "../content/foes/glasshouse.ts";
import type { Act, State } from "../fight/types.ts";
import { ask, board, type Board, end, events, press } from "./board.ts";

const HANDS = ["palm:9", "palm:9", "palm:9", "palm:9", "palm:9"], DECK = Array.from({ length: 20 }, () => "palm");
/** As a run on Hard brings them in act 2. */
const on = (o: Omit<Board, "hand">, hard = true): State => board({ hand: HANDS, deck: DECK, hits: 1.56, hulls: 1.3, hard, ...o });
const ship = (s: State, kind: string) => s.foes.find((f) => f.kind === kind)!;
/** The bays it is about to strike this turn, from the bow on; what waits is left out. */
const bays = (acts: readonly Act[]): readonly (number | null | undefined)[] => acts.filter((a) => a.t === "shot" && (a.in ?? 0) === 0).map((a) => a.rib).sort();
const struck = (s: State, kind: string): number => events(s, "end").filter((e) => { const x = e as { t: string; by?: string }; return x.t === "aim" && x.by === ship(s, kind).id; }).length;
const ALL = [0, 1, 2, 3, 4];

describe("the Winter Garden", () => {
  const five = (s: State): Record<string, string> => Object.fromEntries(s.arms.map((a) => [a.id, ship(s, "cable").id]));
  it("strikes every bay for as long as its tether is out, and five hands haul it in in one turn", () => {
    const s = on({ foes: ["properDistance", "cable"] });
    expect([ship(s, "cable").hull, bays(ship(s, "properDistance").acts)]).toEqual([5, ALL]);
    const waits = end(s);
    expect(bays(ship(waits, "properDistance").acts)).toEqual(ALL);
    const hauled = end(on({ foes: ["properDistance", "cable"], on: five(s) }));
    expect(hauled.foes.map((f) => f.kind)).not.toContain("cable");
    expect(bays(ship(hauled, "properDistance").acts).length).toBeLessThan(3);
  });
  it("strikes every bay again once it has backed off", () => {
    const s = on({ foes: ["properDistance"], turn: 5, on: { a0: "f1", a1: "f1", a2: "f1" } }), f = ship(s, "properDistance");
    f.hull = Math.ceil(f.max / 2) + 5;
    const off = end(s);
    expect(off.foes.map((x) => x.kind)).toContain("cable");
    expect(bays(ship(off, "properDistance").acts)).toEqual(ALL);
  });
  it("is what it was on Regular", () => {
    const s = on({ foes: ["properDistance", "cable"] }, false);
    expect([ship(s, "cable").hull, bays(ship(s, "properDistance").acts).length]).toEqual([8, 1]);
  });
});

describe("the Orchard", () => {
  const held = (hard: boolean): State => end(on({ foes: ["orchard"], on: { a0: "f1", a1: "f1", a2: "f1" } }, hard));
  it("strikes though it is caught, and on Regular it does not", () => {
    for (const hard of [true, false]) {
      const s = held(hard), f = ship(s, "orchard");
      expect(ask(s).caught(f)).toBe(true);
      expect(struck(s, "orchard")).toBe(hard ? bays(f.acts).length : 0);
    }
  });
  it("burns two and five more for each fruit that hangs there", () => {
    const burns = (s: State): number | undefined => ship(s, "orchard").acts.find((a) => a.t === "graze")?.n, s = on({ foes: ["orchard"] }), fruit = s.things.filter((x) => x.kind === "fruit");
    expect([fruit.length, burns(s), burns(press(s, `grab:a0:${fruit[0]!.id}`))]).toEqual([3, 17, 12]);
    expect(burns(on({ foes: ["orchard"] }, false))).toBe(8);
  });
});

describe("the Glasshouse", () => {
  /** With so many whole panes, and hands that hold wrecks each of which breaks one. */
  const at = (panes: number, hard = true, turn = 3, wrecks = 4): State => {
    const s = on({ foes: ["glasshouse"], turn, blood: 500, things: Array.from({ length: wrecks }, (_, i) => ({ kind: "wreck", of: "picket", n: PANE, in: `a${i}` })) }, hard);
    ship(s, "glasshouse").hull = panes * PANE;
    return s;
  };
  const throws = (s: State, many: number): State => press(s, ...s.things.filter((x) => x.kind === "wreck").slice(0, many).map((x) => `throw:${x.id}:f1`));
  const glass = (s: State): readonly Act[] => ship(s, "glasshouse").acts.filter((a) => a.t === "shot" && a.always === true);

  it("loses no more than a row of panes in a turn", () => {
    expect(ship(throws(at(PANES), 4), "glasshouse").hull).toBe((PANES - ROW) * PANE);
    // Of a row that is begun, what is left of it.
    expect(ship(throws(at(PANES - 2), 4), "glasshouse").hull).toBe((PANES - ROW) * PANE);
    expect(ship(throws(at(PANES, false), 4), "glasshouse").hull).toBe((PANES - 4) * PANE);
  });
  it("shows the glass of a row on every bay from the moment that row is gone, and it falls the turn after", () => {
    const two = throws(at(PANES), 2), three = throws(at(PANES), 3);
    expect([glass(two).length, glass(three).map((a) => [a.rib, a.in, a.n])]).toEqual([0, ALL.map((rib) => [rib, 1, 16])]);
    const next = end(three);
    expect(ship(next, "glasshouse").acts.map((a) => [a.t, a.rib, a.in ?? 0])).toEqual(ALL.map((rib) => ["shot", rib, 0]));
    expect(struck(next, "glasshouse")).toBe(5);
  });
  it("lets the glass fall though it is caught", () => {
    const s = end(throws(at(PANES), 3)), held = structuredClone(s);
    Object.assign(ship(held, "glasshouse"), { kept: 9 });
    expect(ask(held).caught(ship(held, "glasshouse"))).toBe(true);
    expect(struck(held, "glasshouse")).toBe(5);
  });
  it("starts again with one planter once the glass is down", () => {
    const after = end(end(throws(at(PANES), 3)));
    expect(ship(after, "glasshouse").acts.map((a) => a.t)).toEqual(["lob"]);
  });
  it("lets no glass fall on Regular, nor with the last row", () => {
    expect(glass(throws(at(PANES, false), 3))).toEqual([]);
    expect(throws(at(1), 1).over ?? end(throws(at(1), 1)).over).toBe("won");
  });
  it("says on the last pane of a row what comes when it breaks, and on Regular says nothing", () => {
    const sign = (panes: number, hard = true) => { const s = at(panes, hard); return rules.glass(s as unknown as Fight, ship(s, "glasshouse") as unknown as Foe); };
    expect(Array.from({ length: PANES }, (_, i) => PANES - i).filter((left) => sign(left) !== null)).toEqual([7, 4]);
    expect(sign(7)).toMatchObject({ icon: "edge", n: glass(throws(at(7), 1))[0]!.n, dots: 1 });
    expect(sign(7, false)).toBeNull();
  });
  it("knows the pane that brings the glass", () => {
    expect(Array.from({ length: PANES }, (_, i) => PANES - i).filter((left) => lastOfRow(left * PANE))).toEqual([7, 4]);
    expect(lastOfRow(7 * PANE - 5)).toBe(true);
  });
});
