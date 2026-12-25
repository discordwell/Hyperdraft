// DESIGN.md 4.2, item 1: two seeds by default, and a claim counts only when it repeats. Two noir runs at 16 fights an
// arm shared 1 of 4 flagged card claims and 3 of their top 10 cards (yard/notes/discover-verify.md).

import { describe, expect, it } from "vitest";
import { BUDGETS, ONE_RUN, billOf, estimate, passOf, renderBill, renderPass, shufflesFor } from "../src/index.ts";
import type { Costs, Finding, Plan, Report } from "../src/index.ts";

const e = (m: number) => estimate([m - 1, m + 1, m]);
const finding = (kind: Finding["kind"], subject: string[], holds: boolean): Finding => ({ kind, subject, claim: `${kind} claim`, est: e(5), bar: null, confirm: e(4), second: null, holds, failed: holds ? null : "held-out" });
const mode = (spent: number | null, marks: number | null) => ({ play: e(1), spent: spent === null ? null : e(spent), marks: marks === null ? null : e(marks), played: 0.5, spentShare: 0.5 });
const action = (kind: string, later: number) => ({ kind, offered: 100, taken: 0.3, on: { mode: "instead" as const, est: { survive: e(0), hp: e(0), later: e(later), runs: 40 } }, never: null });

function report(seed: number, findings: Finding[], uses: [string, number | null, number | null][], days: [string, number][], fights = ["boss_a@50", "boss_b@44"]): Report {
  return {
    game: "g",
    act: 1,
    difficulty: "hard",
    seed,
    findings,
    gauntlet: { fights: fights.map((f) => ({ case: f.split("@")[0]!, difficulty: "hard", hp: Number(f.split("@")[1]) })), shuffles: 24, seedBase: 1, death: 28 },
    cards: uses.map(([card, spent, marks]) => ({ card, mode: mode(spent, marks) })),
    runs: { actions: days.map(([k, v]) => action(k, v)) },
    builds: [{ text: `build at ${seed}` }],
    blind: seed === 2,
  } as unknown as Report;
}

const uses: [string, number | null, number | null][] = [["a", 8, 9], ["b", 7, null], ["c", null, 6], ["d", 2, 1], ["e", 5, 0]];
const days: [string, number][] = [["off:study", -6], ["off:fence", -17], ["off:rest", -19], ["follow:pool", -2]];

describe("a pass of one seed", () => {
  const one = passOf([report(1, [finding("spend", ["a"], true), finding("upgrade", ["b"], true)], uses, days)]);

  it("calls every claim one run, not a finding", () => {
    expect(one.claims).toHaveLength(2);
    for (const c of one.claims) expect(c.status).toBe(ONE_RUN);
  });

});

describe("a pass of two seeds", () => {
  const two = passOf([
    report(1, [finding("spend", ["a"], true), finding("upgrade", ["b"], true), finding("pair", ["c", "d"], true)], uses, days),
    report(2, [finding("spend", ["a"], true), finding("upgrade", ["b"], false), finding("pair", ["d", "c"], true), finding("card-low", ["e"], true)], [["a", 8.5, 9.1], ["b", 6, null], ["c", null, 7], ["e", 5, 0], ["d", 3, 1]], [["off:study", -5], ["off:fence", -20], ["off:rest", -18]]),
  ]);

  // Bug 2026-12-07: two runs of the lab shared one claim of four, and each told all of its own.
  it("counts a claim as a finding only when it holds at every seed", () => {
    const status = Object.fromEntries(two.claims.map((c) => [`${c.kind} ${[...c.subject].sort().join("+")}`, c.status]));
    expect(status).toEqual({ "spend a": "finding", "pair c+d": "finding", "upgrade b": "did not repeat", "card-low e": "did not repeat" });
    expect(two.claims[0]!.status).toBe("finding");
  });

  it("compares the top uses when spent, and the order of each choice between fights", () => {
    expect(two.uses.bySeed[0]!.map((u) => `${u.card} ${u.use}`)).toEqual(["a marks", "a spent text", "b spent text", "c marks", "e spent text"]);
    expect(two.uses.shared).toEqual(["a marks", "a spent text", "b spent text", "c marks", "e spent text"]);
    expect(two.uses.same).toBe(true);
    const off = two.orders.find((o) => o.type === "off")!;
    expect(off.bySeed).toEqual([["off:study", "off:fence", "off:rest"], ["off:study", "off:rest", "off:fence"]]);
    expect(off.same).toBe(false);
    // A choice with one kind forced in place of its siblings has no order to compare.
    expect(two.orders.map((o) => o.type)).toEqual(["off"]);
  });

  it("says whether the gauntlet was the same at both seeds", () => {
    expect(two.gauntletSame).toBe(true);
    const moved = passOf([report(1, [], uses, days), report(2, [], uses, days, ["boss_a@50", "boss_c@40"])]);
    expect(moved.gauntletSame).toBe(false);
    expect(renderPass(two)).toContain("is the same at every seed");
  });
});
