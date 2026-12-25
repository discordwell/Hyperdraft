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

  it("prints it", () => {
    expect(renderPass(one)).toContain(`One seed: ${ONE_RUN}`);
    expect(ONE_RUN).toBe("one run, not a finding");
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

describe("the bill", () => {
  const plan: Plan = { fights: 6, cards: 100, startCards: 8, relics: 56, spentCards: 12, kinds: 12, tags: 20, buildCards: 18, leafNumbers: 30, runs: true, second: true };
  const costs: Costs = { run: 1.1, shell: 0.7, search: 2.1, best: 7, second: 7, low: { search: 0.7, best: 0.7 }, how: ["measured"] };

  it("reads 48 fights an arm and 64 held-out from the gauntlet's size", () => {
    expect(shufflesFor(BUDGETS.full.fights, 6)).toBe(8);
    expect(shufflesFor(BUDGETS.full.confirmFights, 6)).toBe(11);
    expect(shufflesFor(48, 4)).toBe(12);
  });

  it("adds every stage's fights at their cost, a seed and the pass", () => {
    const b = billOf(BUDGETS.full, plan, costs, 2, 8);
    const cards = b.rows.find((r) => r.stage.startsWith("card values"))!;
    expect(cards.arms).toBe(300);
    expect(cards.count).toBe(300 * 48);
    expect(cards.threadHours).toBeCloseTo((300 * 48 * 0.7) / 3600, 6);
    expect(b.seedHours).toBeCloseTo(b.rows.reduce((a, r) => a + r.threadHours, 0), 6);
    expect(b.passHours).toBeCloseTo(2 * b.seedHours, 6);
    expect(b.wallHours).toBeCloseTo(b.passHours / 8, 6);
    // Priced at the low costs, the search's and the best build's stages cost less, the rest the same.
    expect(b.low.seedHours).toBeLessThan(b.seedHours);
    expect(b.low.seedHours).toBeGreaterThan(cards.threadHours);
    const text = renderBill(b);
    expect(text).toContain("thread-hours");
    expect(text).toContain("2 seeds");
  });

  it("prices no whole runs and no second pilot when there are none", () => {
    const b = billOf(BUDGETS.small, { ...plan, runs: false, second: false, kinds: 0 }, costs, 1, 2);
    expect(b.rows.some((r) => r.unit === "runs")).toBe(false);
    expect(b.rows.some((r) => r.stage.includes("second pilot"))).toBe(false);
  });
});
