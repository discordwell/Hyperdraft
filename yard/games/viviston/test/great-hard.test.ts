// The great ships of act 2 as they are on Hard (asked for so, 2026-12-24), played.

import { describe, expect, it } from "vitest";
import type { Act, State } from "../fight/types.ts";
import { board, type Board, end } from "./board.ts";

const HANDS = ["palm:9", "palm:9", "palm:9", "palm:9", "palm:9"], DECK = Array.from({ length: 20 }, () => "palm");
/** As a run on Hard brings them in act 2. */
const on = (o: Omit<Board, "hand">, hard = true): State => board({ hand: HANDS, deck: DECK, hits: 1.56, hulls: 1.3, hard, ...o });
const ship = (s: State, kind: string) => s.foes.find((f) => f.kind === kind)!;
/** The bays it is about to strike this turn, from the bow on; what waits is left out. */
const bays = (acts: readonly Act[]): readonly (number | null | undefined)[] => acts.filter((a) => a.t === "shot" && (a.in ?? 0) === 0).map((a) => a.rib).sort();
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
