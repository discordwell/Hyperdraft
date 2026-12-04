// core's content queries over the real noir content: the enemy types a case
// can bring, through its slots, its Scene and its enemies' own summons.

import { describe, expect, it } from "vitest";
import { enemiesOfCase, opsIn } from "@yard/core";
import { content } from "../src/index.ts";
import { BIG_SAL_OFFICE, CABLE_STREET_SCHOOL, WATER_TOWER } from "../src/act1/cases.ts";
import { NIGHT_COURT } from "../src/act1/boss.ts";
import { THE_LEDGER_CAGE } from "../src/act1/spine.ts";

const brings = (id: string) => [...enemiesOfCase(content, content.cases[id as never]!)].sort();

describe("enemiesOfCase", () => {
  it("follows an enemy's own summons and every wave: Big Sal calls Goons and his collectors bring a Mugger, the Nightbird whistles up a Mack, the Professor calls Pickpockets", () => {
    expect(brings(BIG_SAL_OFFICE)).toEqual(["big_sal", "goon", "mugger"]);
    expect(brings(NIGHT_COURT)).toEqual(["mack", "nightbird", "pickpocket"]);
    expect(brings(CABLE_STREET_SCHOOL)).toEqual(["pickpocket", "professor", "sewer_rat"]);
  });
  it("follows the Scene's arrivals, the boss's Debtors and his pickers", () => {
    expect(brings(WATER_TOWER)).toEqual(["yard_bull"]);
    expect(brings(THE_LEDGER_CAGE)).toEqual(["debtor", "ragman", "ragpicker"]);
  });
});

describe("opsIn", () => {
  it("reaches operations inside if and delay", () => {
    const ops = opsIn([{ op: "if", cond: { cond: "paired" }, then: [{ op: "delay", effect: [{ op: "draw", n: 1 }] }], else: [{ op: "block", amount: 2 }] }]);
    expect(ops.map((o) => o.op)).toEqual(["if", "delay", "draw", "block"]);
  });
});
