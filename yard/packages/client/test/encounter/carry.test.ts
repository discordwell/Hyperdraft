import { describe, expect, it } from "vitest";
import { CARRIED, Carry, LEAN, PARK_MS } from "../../src/encounter/carry.ts";

const at = (x: number) => ({ x, y: 400, k: CARRIED.k });

describe("a carried card", () => {
  it("is under the pointer on every frame, grown from the size it was taken at", () => {
    const c = new Carry({ x: 100, y: 400, k: 1.18 }, 0, CARRIED.ms);
    expect(c.step(at(100), false, 0, PARK_MS)).toMatchObject({ x: 100, k: 1.18 });
    for (let t = 16; t <= 160; t += 16) expect(c.step(at(100 + t), false, t, PARK_MS).x).toBe(100 + t);
    expect(c.step(at(260), false, 176, PARK_MS).k).toBeCloseTo(CARRIED.k);
  });

  it("leans into its speed, never far, and stands upright 120 ms after it stops", () => {
    const c = new Carry(at(0), 0, 0);
    let lean = 0;
    for (let t = 16; t <= 320; t += 16) lean = c.step(at(t * 4), false, t, PARK_MS).lean;
    expect(lean).toBeGreaterThan(LEAN.most * 0.9);
    expect(lean).toBeLessThanOrEqual(LEAN.most);
    for (let t = 336; t <= 448; t += 16) lean = c.step(at(1280), false, t, PARK_MS).lean;
    expect(lean).toBeLessThan(1);
  });

  it("slides to its place when it is aimed, and is there at once with motion off", () => {
    const c = new Carry(at(0), 0, 0);
    c.step(at(600), false, 200, PARK_MS);
    const home = { x: 100, y: 700, k: 1 };
    const mid = c.step(home, true, 216, PARK_MS);
    expect(mid.x).toBe(600);
    expect(c.step(home, true, 216 + PARK_MS / 2, PARK_MS).x).toBeLessThan(300);
    expect(c.step(home, true, 216 + PARK_MS, PARK_MS)).toMatchObject(home);
    const off = new Carry(at(0), 0, 0);
    off.step(at(600), false, 200, 0);
    expect(off.step(home, true, 216, 0)).toMatchObject({ ...home, lean: 0 });
  });
});
