// core's content queries over the real noir content: the enemy types a case
// can bring, through its slots, its Scene and its enemies' own summons.

import { describe, expect, it } from "vitest";
import { enemiesOfCase, opsIn } from "@yard/core";
import { content } from "../src/index.ts";
import { BIG_SAL_OFFICE, CABLE_STREET_SCHOOL, GRAY_HOMBURG } from "../src/act1/cases.ts";
import { NIGHT_COURT } from "../src/act1/boss.ts";
import { THE_LEDGER_CAGE } from "../src/act1/spine.ts";

const brings = (id: string) => [...enemiesOfCase(content, content.cases[id as never]!)].sort();

describe("enemiesOfCase", () => {
  // tune-summons (2026-12-06): Big Sal calls his Bagman, the Professor Greenhorns; Leon Hatch, a Mack, is Night Court's own wave.
  it("follows an enemy's own summons and every wave: Big Sal calls a Bagman and his boy and collectors are a Goon and a Mugger, Leon Hatch is a Mack and the lawyer's man a Mugger, the Professor calls Greenhorns", () => {
    expect(brings(BIG_SAL_OFFICE)).toEqual(["bagman", "big_sal", "goon", "mugger"]);
    expect(brings(NIGHT_COURT)).toEqual(["mack", "mugger", "nightbird", "pickpocket"]);
    expect(brings(CABLE_STREET_SCHOOL)).toEqual(["greenhorn", "pickpocket", "professor"]);
  });
  it("follows the Scene's arrivals, the boss's Debtors and his pickers", () => {
    // The Gray Homburg's rats come up from under the pier (its Scene), and the Packard's driver is a Mugger.
    // From day 5 the Packard's lookout and his partner (rule 185), Goons.
    expect(brings(GRAY_HOMBURG)).toEqual(["goon", "mugger", "sewer_rat"]);
    expect(brings(THE_LEDGER_CAGE)).toEqual(["debtor", "ragman", "ragpicker"]);
  });
});

describe("opsIn", () => {
  it("reaches operations inside if and delay", () => {
    const ops = opsIn([{ op: "if", cond: { cond: "paired" }, then: [{ op: "delay", effect: [{ op: "draw", n: 1 }] }], else: [{ op: "block", amount: 2 }] }]);
    expect(ops.map((o) => o.op)).toEqual(["if", "delay", "draw", "block"]);
  });
});
