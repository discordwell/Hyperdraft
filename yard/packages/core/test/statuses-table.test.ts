// A game's statuses as a table (BUILD.md X3, statuses.ts): the damage function reads behaviours, not names, so a status
// under any id does what its row says; a table core cannot play is refused with its reasons.

import { describe, expect, it } from "vitest";
import type { StatusTable } from "../src/index.ts";
import { CLASSIC_STATUSES, computeHit, noStatuses, statusTableFaults } from "../src/index.ts";

const OWN: StatusTable = [
  { id: "might", behaviour: "hitBonus", ticks: "never", name: "Might" },
  { id: "fury", behaviour: "hitBonus", ticks: "sideEnd", cap: 9, name: "Fury" },
  { id: "marked", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Marked" },
  { id: "dazed", behaviour: "dealsLess", ticks: "sideEnd", name: "Dazed" },
];

describe("a status table", () => {
  it("gives every unit each of its statuses at 0, in its order", () => {
    expect(Object.keys(noStatuses(OWN))).toEqual(["might", "fury", "marked", "dazed"]);
    expect(Object.keys(noStatuses())).toEqual(CLASSIC_STATUSES.map((d) => d.id));
  });

  it("is read by behaviour: two that add to hits both add, and one that makes its owner take more multiplies, under any id", () => {
    const attacker = { ...noStatuses(OWN), might: 2, fury: 3 } as never;
    expect(computeHit(10, attacker, noStatuses(OWN), true, undefined, OWN)).toBe(15);
    expect(computeHit(10, attacker, { ...noStatuses(OWN), marked: 1 } as never, true, undefined, OWN)).toBe(22);
    // The same stacks under the classic ids do nothing in this game's table: no row names them.
    expect(computeHit(10, { ...noStatuses(OWN), might: 2, fury: 3, grit: 5 } as never, { ...noStatuses(OWN), exposed: 1 } as never, true, undefined, OWN)).toBe(15);
  });

  it("is the same hit as the classic table's for the classic four under their behaviours", () => {
    const attacker = { ...noStatuses(), grit: 2, shaken: 1 };
    const target = { ...noStatuses(), exposed: 1 };
    expect(computeHit(7, attacker, target, true, undefined, CLASSIC_STATUSES)).toBe(computeHit(7, attacker, target, true));
  });

  it("refuses a table core cannot play, with each reason", () => {
    expect(statusTableFaults(OWN)).toEqual([]);
    expect(statusTableFaults(CLASSIC_STATUSES)).toEqual([]);
    const bad: StatusTable = [
      { id: "a", behaviour: "hitBonus", ticks: "afterHurt", name: "A" },
      { id: "a", behaviour: "takesMore", ticks: "never", sparesFresh: true, name: "A again" },
      { id: "b", behaviour: "dealsLess", ticks: "sideEnd", cap: 0, name: " " },
    ];
    expect(statusTableFaults(bad)).toEqual([
      "status a ticks after it hurts but does no damage over time",
      "status a is stated twice",
      "status a spares a fresh application but does not tick at the side's end",
      "status b has a cap that is not a whole number of 1 or more",
      "status b has no name",
    ]);
  });
});
