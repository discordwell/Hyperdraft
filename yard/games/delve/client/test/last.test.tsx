// What a foe does as it falls (skin/last.ts), on its own clock.

import { describe, expect, it } from "vitest";
import { HURLS, LETS_GO, RUNS_BACK, TOPPLES } from "../foe-looks.ts";
import { fallingAt, overAt, swimmingAt, type Last } from "../skin/last.ts";

const her = { x: 200, y: 400, tall: 270 }, grid = { k: 2, unit: 4, floor: 400 };
const felled = (move: string, art: string, run: readonly number[] = []): Last => ({ move, art, height: 200, x: 700, y: 400, t0: 1000, lands: 1800, run });
const steps = (l: Last, till = overAt(l)) => Array.from({ length: Math.floor((till - l.t0) / 10) + 1 }, (_, i) => l.t0 + i * 10);

describe("a foe as it falls", () => {
  it("sets out from where it stood, never jumps, and is gone at its end", () => {
    for (const l of [felled(LETS_GO, "enemy/delve_crawler+hangs"), felled(RUNS_BACK, "enemy/delve_eel", [500, 400, 300]), felled(HURLS, "enemy/delve_watch")]) {
      const seen = steps(l).map((t) => fallingAt(l, her, t));
      expect([seen[0]!.x, seen[0]!.y], l.move).toEqual([700, 400]);
      for (let i = 1; i < seen.length; i++) expect(Math.hypot(seen[i]!.x - seen[i - 1]!.x, seen[i]!.y - seen[i - 1]!.y), `${l.move} at ${i * 10} ms`).toBeLessThan(45);
      expect(fallingAt(l, her, overAt(l)).alpha).toBe(0);
    }
  });

  it("brings the Crawler down on her from over her head, with its thread left behind", () => {
    const l = felled(LETS_GO, "enemy/delve_crawler+hangs"), before = fallingAt(l, her, 1640), on = fallingAt(l, her, l.lands);
    expect(before.art).toBe("enemy/delve_crawler");
    expect(her.y - before.y).toBeGreaterThan(her.tall * .8);
    expect(Math.abs(on.x - her.x)).toBeLessThan(60);
    expect(on.y).toBeGreaterThan(before.y + 40);
    expect(on.y).toBeLessThan(her.y);
  });

  it("runs the Eel over its blocks in their order to her, and has it in one place at a time", () => {
    const l = felled(RUNS_BACK, "enemy/delve_eel", [500, 400, 300]);
    const swims = steps(l, l.lands - 1).flatMap((t) => (swimmingAt(grid, l, her, t) === null ? [] : [{ t, ...swimmingAt(grid, l, her, t)! }]));
    expect(swims.map((s) => s.x)).toEqual(swims.map((s) => s.x).toSorted((a, b) => b - a));
    expect(swims[0]!.x).toBeGreaterThan(600);
    expect(Math.abs(swims.at(-1)!.x - her.x)).toBeLessThan(80);
    // It leaves the water for her alone.
    expect(swims.filter((s) => s.x > 380).every((s) => s.under > .1)).toBe(true);
    expect(swims.at(-1)!.under).toBeLessThan(.1);
    expect(swimmingAt(grid, l, her, l.lands)).toBeNull();
  });

  // 2026-12-23: from a fight's last blow she stays beside the foe she felled until no number hangs, so it comes up there.
  it("brings the Eel up at her where she still stands beside it, by way of the first of its blocks and no further", () => {
    const l = felled(RUNS_BACK, "enemy/delve_eel", [500, 400, 300]), beside = { ...her, x: 600 };
    const swims = steps(l, l.lands - 1).flatMap((t) => swimmingAt(grid, l, beside, t) ?? []), xs = swims.map((s) => s.x);
    expect(Math.min(...xs)).toBeGreaterThan(480);
    expect(Math.min(...xs)).toBeLessThan(580);
    expect(Math.abs(xs.at(-1)! - beside.x)).toBeLessThan(80);
    expect(swims.at(-1)!.under).toBeLessThan(.1);
    for (let i = 1; i < swims.length; i++) expect(Math.hypot(swims[i]!.x - swims[i - 1]!.x, swims[i]!.y - swims[i - 1]!.y), `step ${i}`).toBeLessThan(45);
  });

  it("brings a Hall Miner down on the King behind him, off his feet, and then down the front of him", () => {
    const king = { who: "e2", x: 1100, y: 420, tall: 420 }, l = { ...felled(TOPPLES, "enemy/delve_hallminer"), onto: king };
    const seen = steps(l).map((t) => fallingAt(l, king, t)), on = fallingAt(l, king, l.lands), end = fallingAt(l, king, overAt(l));
    expect(seen.map((s) => s.x)).toEqual(seen.map((s) => s.x).toSorted((a, b) => a - b));
    for (let i = 1; i < seen.length; i++) expect(Math.hypot(seen[i]!.x - seen[i - 1]!.x, seen[i]!.y - seen[i - 1]!.y), `${i * 10} ms`).toBeLessThan(45);
    expect(king.x - on.x).toBeLessThan(king.tall * .4);
    expect(king.y - on.y).toBeGreaterThan(king.tall * .2);
    expect([end.y, end.alpha]).toEqual([l.y, 0]);
  });

  it("leaves the Watch's hand empty from his throw on", () => {
    const l = felled(HURLS, "enemy/delve_watch"), thrown = steps(l).filter((t) => fallingAt(l, her, t).empty);
    expect(thrown[0]).toBeGreaterThan(l.t0 + 300);
    expect(thrown[0]).toBeLessThan(l.lands - 200);
    expect(thrown.at(-1)).toBe(overAt(l));
  });
});
