// The play rule of the recorded-run spec (gfx/input/progress.ts) on a page whose door settings come before the press.
// Regression (ask beast T7-record-progress, 2026-12-12): the keys ran door:shut, door:hold, endTurn:hold every turn, so
// the pen was held and never shut, and the third game's first fight never ended in 200 clicks.

import { describe, expect, it } from "vitest";
import type { Control } from "../input/progress.ts";
import { pick, pressed, start } from "../input/progress.ts";

/** A fight with a door: each turn deals two cards; shutting the door on a turn's end cages one thing; three end it. */
function doorFight() {
  let turn = 1;
  let hand = [1, 2];
  let door: "hold" | "shut" = "hold";
  let caged = 0;
  const shuts: number[] = [];
  const controls = (): Control[] => (caged >= 3 ? [] : [...hand.map((c) => ({ key: `play:${turn}.${c}`, enabled: true })), { key: "door:shut", enabled: true }, { key: "door:hold", enabled: true }, { key: `endTurn:${door}`, enabled: true }]);
  const press = (key: string): void => {
    if (key.startsWith("play:")) hand = hand.filter((c) => `play:${turn}.${c}` !== key);
    else if (key === "door:shut") door = "shut";
    else if (key === "door:hold") door = "hold";
    else {
      if (door === "shut") {
        caged += 1;
        shuts.push(turn);
      }
      turn += 1;
      hand = [1, 2];
      door = "hold";
    }
  };
  return { controls, press, done: () => caged >= 3, shuts, clicks: 0 };
}

describe("the recorded-run spec's play rule", () => {
  it("ends a fight whose door's two settings undo each other and come before the press", () => {
    const f = doorFight();
    const p = start(f.controls());
    let clicks = 0;
    for (; clicks < 200 && !f.done(); clicks++) {
      const key = pick(p, f.controls())!;
      f.press(key);
      pressed(p, key, f.controls());
    }
    expect(f.done()).toBe(true);
    expect(clicks).toBeLessThan(40);
    // The first turn learns that door:hold undoes; every turn after it ends with the door shut.
    expect(f.shuts).toEqual([2, 3, 4]);
    expect([...p.back]).toEqual(["door:hold"]);
  });

  it("never reads a turn's end as an undo, though the page deals the same controls again", () => {
    const same: Control[] = [{ key: "play:a", enabled: false }, { key: "endTurn", enabled: true }];
    const p = start(same);
    for (let i = 0; i < 5; i++) {
      expect(pick(p, same)).toBe("endTurn");
      pressed(p, "endTurn", same);
    }
    expect(p.back.size).toBe(0);
  });

  it("presses a disabled control never, and nothing when none is enabled", () => {
    const p = start([]);
    expect(pick(p, [{ key: "play:a", enabled: false }])).toBeNull();
    expect(pick(p, [{ key: "play:a", enabled: false }, { key: "play:b", enabled: true }])).toBe("play:b");
  });
});
