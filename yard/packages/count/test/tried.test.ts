import { expect, it } from "vitest";
import type { Trial } from "../src/tried.ts";
import { worths } from "../src/tried.ts";

/** A roll from 0 up to 1, the same every time. */
const dice = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const boards = Array.from({ length: 60 }, (_, i) => ({ act: 1 + (i % 3), tier: i % 5 === 0 ? "boss" : "normal" }));
const bossAt = (b: number): boolean => boards[b]!.tier === "boss";
/** 12,000 fights, each with a few of forty cards changed: what a fight costs, less what each card saves of it, and luck. */
function told(saves: (card: string, board: number) => number) {
  const d = dice(7);
  const luck = (): number => (d() + d() + d() - 1.5) / 2;
  const trials = Array.from({ length: 12_000 }, (_, i): Trial => {
    const board = i % boards.length;
    const cards = [...new Set(Array.from({ length: Math.floor(d() * 5) }, () => `c${Math.floor(d() * 40)}`))];
    return { board, changed: cards.map((c) => [c, 1] as const), cost: (bossAt(board) ? 100 : 20) * (1 + luck() - cards.reduce((a, c) => a + saves(c, board), 0)) };
  });
  return worths(trials, boards);
}

// Promise: which card helped, as told, is which card helped (2026-12-23, `count cards`).
it("tells what each card saved, and where", () => {
  const { by } = told((c, b) => (c === "c1" ? 0.1 : c === "c2" && bossAt(b) ? 0.25 : c === "c3" ? -0.08 : 0));
  // What is told is held near nothing where the fights are few, so a card's own is a part of what it saves.
  expect(by["c1"]!.all.saves).toBeCloseTo(0.1, 1);
  expect(by["c3"]!.all.saves).toBeCloseTo(-0.08, 1);
  expect(by["c2"]!.tiers["normal"]!.saves).toBeCloseTo(0, 1);
  const atBosses = Object.entries(by).sort(([, a], [, b]) => b.tiers["boss"]!.saves - a.tiers["boss"]!.saves);
  expect(atBosses[0]![0]).toBe("c2");
  // And it is sure of the one that helps.
  expect(by["c1"]!.all.saves).toBeGreaterThan(by["c1"]!.all.give);
});

// Promise: cards that do nothing are not told as better or worse (2026-12-23).
it("tells no card as better or worse where none is", () => {
  const { by, differ } = told(() => 0);
  expect(differ).toBeLessThan(0.02);
  expect(Math.max(...Object.values(by).map((x) => Math.abs(x.all.saves)))).toBeLessThan(0.03);
  // Nothing lies inside what it says it may be off by, for nearly all of the forty.
  expect(Object.values(by).filter((x) => Math.abs(x.all.saves) > x.all.give).length).toBeLessThan(5);
});
