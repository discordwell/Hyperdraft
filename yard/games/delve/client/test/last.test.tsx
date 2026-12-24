// What a foe does as it falls (skin/last.ts), on its own clock.

import { describe, expect, it } from "vitest";
import { HURLS, TOPPLES } from "../foe-looks.ts";
import { fallingAt, overAt, type Last } from "../skin/last.ts";

const her = { x: 200, y: 400, tall: 270 };
const felled = (move: string, art: string): Last => ({ move, art, height: 200, x: 700, y: 400, t0: 1000, lands: 1800 });
const steps = (l: Last, till = overAt(l)) => Array.from({ length: Math.floor((till - l.t0) / 10) + 1 }, (_, i) => l.t0 + i * 10);

describe("a foe as it falls", () => {
  it("sets out from where it stood, never jumps, and is gone at its end", () => {
    for (const l of [felled(TOPPLES, "enemy/delve_hallminer"), felled(HURLS, "enemy/delve_watch")]) {
      const seen = steps(l).map((t) => fallingAt(l, her, t));
      expect([seen[0]!.x, seen[0]!.y], l.move).toEqual([700, 400]);
      for (let i = 1; i < seen.length; i++) expect(Math.hypot(seen[i]!.x - seen[i - 1]!.x, seen[i]!.y - seen[i - 1]!.y), `${l.move} at ${i * 10} ms`).toBeLessThan(45);
      expect(fallingAt(l, her, overAt(l)).alpha).toBe(0);
    }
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
