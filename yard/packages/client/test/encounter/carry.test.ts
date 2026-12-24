import { describe, expect, it } from "vitest";
import { AIR, CARRIED, Carry, LEAN, SETTLE_MS } from "../../src/encounter/carry.ts";

const at = (x: number) => ({ x, y: 400, k: CARRIED.k });

describe("a carried card", () => {
  // The owner, 2026-12-24: the thing's own middle decides the place, never the spot at which it was taken.
  it("has its middle under the pointer 90 ms after it was taken, whatever part of it he took, and keeps it there", () => {
    const c = new Carry({ x: 40, y: 300, k: 1.18 }, 0);
    expect(c.step(at(100), AIR.hand, 0, CARRIED.ms)).toMatchObject({ x: 40, y: 300, k: 1.18 });
    c.step(at(110), AIR.hand, 45, CARRIED.ms);
    for (let t = 90; t <= 160; t += 10) expect(c.step(at(100 + t), AIR.hand, t, CARRIED.ms)).toMatchObject(at(100 + t));
  });

  it("leans into its speed, never far, and stands upright 120 ms after it stops", () => {
    const c = new Carry(at(0), 0);
    let lean = 0;
    for (let t = 16; t <= 320; t += 16) lean = c.step(at(t * 4), AIR.away, t, CARRIED.ms).lean;
    expect(lean).toBeGreaterThan(LEAN.most * 0.9);
    expect(lean).toBeLessThanOrEqual(LEAN.most);
    for (let t = 336; t <= 448; t += 16) lean = c.step(at(1280), AIR.away, t, CARRIED.ms).lean;
    expect(lean).toBeLessThan(1);
  });

  it("slides into the place it comes over and out again, and is there at once with motion off", () => {
    const c = new Carry(at(600), 0);
    c.step(at(600), AIR.away, 0, 0);
    const lies = { x: 100, y: 700, k: 0.4 };
    expect(c.step(lies, "play:3:", 216, SETTLE_MS).x).toBe(600);
    expect(c.step(lies, "play:3:", 216 + SETTLE_MS / 2, SETTLE_MS).x).toBeLessThan(300);
    expect(c.step(lies, "play:3:", 216 + SETTLE_MS, SETTLE_MS)).toMatchObject(lies);
    expect(c.step(at(600), AIR.away, 400, SETTLE_MS).x).toBe(100);
    const off = new Carry(at(0), 0);
    expect(off.step(lies, "play:3:", 216, 0)).toMatchObject({ ...lies, lean: 0 });
  });
});
