import { describe, expect, it } from "vitest";
import type { Trial } from "../src/tried.ts";
import { worths } from "../src/tried.ts";

/** A roll from 0 up to 1, the same every time. */
const dice = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const bell = (d: () => number): number => Math.sqrt(-2 * Math.log(1 - d())) * Math.cos(2 * Math.PI * d());

describe("which of the cards tried together helped", () => {
  const boards = Array.from({ length: 60 }, (_, i) => ({ act: 1 + (i % 3), tier: i % 5 === 0 ? "boss" : "normal" }));
  // Forty cards of which three do something: one everywhere, one at bosses alone, one harms.
  const saves = (c: string, b: number): number => (c === "c1" ? 0.1 : c === "c2" && boards[b]!.tier === "boss" ? 0.25 : c === "c3" ? -0.08 : 0);
  /** What a fight costs: a boss five times what a plain one does. */
  const of = (b: number): number => (boards[b]!.tier === "boss" ? 100 : 20);
  const d = dice(7);
  const trials = Array.from({ length: 12_000 }, (_, i): Trial => {
    const board = i % boards.length;
    const changed = Array.from({ length: Math.floor(d() * 5) }, () => `c${Math.floor(d() * 40)}`).filter((c, k, all) => all.indexOf(c) === k).map((c) => [c, 1] as const);
    return { board, changed, cost: of(board) * (1 + (board % 7) / 20 + 0.25 * bell(d) - changed.reduce((a, [c]) => a + saves(c, board), 0)) };
  });
  const w = worths(trials, boards);

  // Promise: which card helped, as told, is which card helped (2026-12-23, `count cards`).
  it("finds what was hidden, each where it works", () => {
    expect(Math.abs(w.by["c1"]!.all.saves - 0.1)).toBeLessThan(0.04);
    expect(w.by["c2"]!.tiers["boss"]!.saves).toBeGreaterThan(0.1);
    expect(Math.abs(w.by["c2"]!.tiers["normal"]!.saves)).toBeLessThan(0.05);
    expect(Math.abs(w.by["c3"]!.all.saves + 0.08)).toBeLessThan(0.04);
    expect(Math.abs(w.stray["1/normal"]! - 0.25)).toBeLessThan(0.04);
  });
  // Promise: cards that do nothing are not told as better or worse (2026-12-23).
  it("says so of a game whose cards do nothing", () => {
    const none = Array.from({ length: 6000 }, (_, i): Trial => ({ board: i % boards.length, changed: Array.from({ length: Math.floor(d() * 5) }, () => [`c${Math.floor(d() * 40)}`, 1] as const).filter(([c], k, all) => all.findIndex(([x]) => x === c) === k), cost: of(i % boards.length) * (1 + 0.25 * bell(d)) }));
    const flat = worths(none, boards);
    expect(flat.differ).toBeLessThanOrEqual(0.02);
    expect(Math.max(...Object.values(flat.by).map((x) => x.all.saves))).toBeLessThan(0.03);
    expect(w.differ).toBeGreaterThanOrEqual(0.02);
  });
  it("is as sure as it says: about one in twenty of the rest lies outside its interval", () => {
    const rest = Object.entries(w.by).filter(([c]) => !["c1", "c2", "c3"].includes(c));
    expect(rest.filter(([, x]) => Math.abs(x.all.saves) > x.all.give).length).toBeLessThanOrEqual(5);
  });
});
