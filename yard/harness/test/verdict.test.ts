// How the runner settles what a check returned (DESIGN 2.6, 3.1).

import { describe, expect, it } from "vitest";
import type { Check, Plan, Stamp, Verdict } from "../checks/types.ts";
import { blocks, settle, stampFor } from "../run/verdict.ts";

const PLAN: Plan = { source: "a toy plan", counts: { enemies: 3 } };
const MACHINE = { mechanicsHash: "m".repeat(16), contentHash: "c".repeat(16), commit: "abc123", load: 1.5 };

const check = (over: Partial<Check> = {}): Check => ({
  id: "t.x",
  rows: ["T1"],
  level: "data",
  cls: "gate",
  holds: { stage: true, for: "loop", why: "a toy gate" },
  stages: ["A1"],
  plants: ["t.x"],
  run: async () => {
    throw new Error("not run here");
  },
  ...over,
});

const BASE: Stamp = stampFor(check(), MACHINE);
const verdict = (over: Partial<Verdict> = {}): Verdict => ({ check: "t.x", state: "pass", examined: 3, stamp: BASE, evidence: "looked", ...over });

describe("settling a verdict", () => {
  it("fails a check that examined 0 of a least of 3, whatever it found", () => {
    const c = check({ cls: "advisory", least: (p) => p.counts["enemies"]! });
    const v = settle(c, { value: verdict({ examined: 0 }) }, BASE, PLAN);
    expect(v.state).toBe("fail");
    expect(v.faults?.[0]).toMatchObject({ code: "verdict.under-least", message: expect.stringContaining("examined 0 of a least of 3") });
    expect(settle(c, { value: verdict({ examined: 3 }) }, BASE, PLAN).state).toBe("pass");
  });

  it("fails a gate that returns undecided, and records a band's undecided as it is", () => {
    expect(settle(check(), { value: verdict({ state: "undecided" }) }, BASE, PLAN)).toMatchObject({ state: "fail", faults: [{ code: "verdict.gate-undecided" }] });
    expect(settle(check({ cls: "band" }), { value: verdict({ state: "undecided" }) }, BASE, PLAN).state).toBe("undecided");
  });

  it("fails a check that throws, returns nothing, or returns a malformed verdict", () => {
    expect(settle(check(), { error: new Error("boom") }, BASE, PLAN)).toMatchObject({ state: "fail", faults: [{ code: "check.threw", message: "threw: boom" }] });
    expect(settle(check(), { value: undefined }, BASE, PLAN).faults?.[0]?.code).toBe("verdict.malformed");
    expect(settle(check(), { value: { ...verdict(), state: "green" } }, BASE, PLAN).faults?.[0]?.message).toContain("state 'green'");
    expect(settle(check(), { value: { ...verdict(), examined: -1 } }, BASE, PLAN).faults?.[0]?.message).toContain("examined is not a count");
  });

  it("fills the stamp from the runner and keeps what the check knows better", () => {
    const v = settle(check(), { value: { ...verdict(), stamp: { seeds: "confirm[0..300)" } } }, BASE, PLAN);
    expect(v.stamp).toEqual({ ...BASE, seeds: "confirm[0..300)" });
    expect(Object.keys(v.stamp).sort()).toEqual(["acts", "commit", "contentHash", "difficulty", "load", "mechanicsHash", "player", "seeds"]);
  });

  it("fails a verdict whose stamp has an empty field", () => {
    const v = settle(check(), { value: { ...verdict(), stamp: { commit: "" } } }, BASE, PLAN);
    expect(v.faults?.[0]).toMatchObject({ code: "verdict.stamp", message: expect.stringContaining("commit") });
  });

  it("stamps what a play-level check reads from its record", () => {
    const s = stampFor(check({ on: { player: "reference", difficulty: "hard", acts: [1, 3] }, bill: { arms: 2, seeds: 300, interval: 3 } }), MACHINE);
    expect(s).toMatchObject({ player: "reference", difficulty: "hard", acts: "1-3", seeds: "300" });
  });

  it("blocks on a gate that does not pass, and never on a band or a census", () => {
    expect(blocks(check(), verdict({ state: "blind" }))).toBe(true);
    expect(blocks(check(), verdict({ state: "untrusted" }))).toBe(true);
    expect(blocks(check(), verdict())).toBe(false);
    expect(blocks(check({ cls: "band" }), verdict({ state: "fail" }))).toBe(false);
    expect(blocks(check({ cls: "advisory" }), verdict({ state: "fail" }))).toBe(false);
  });
});
