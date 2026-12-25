import { describe, expect, it } from "vitest";
import { AIR, CARRIED, Carry } from "../../src/encounter/carry.ts";

const at = (x: number) => ({ x, y: 400, k: CARRIED.k });

describe("a carried card", () => {
  // The owner, 2026-12-24: the thing's own middle decides the place, never the spot at which it was taken.
  it("has its middle under the pointer 90 ms after it was taken, whatever part of it he took, and keeps it there", () => {
    const c = new Carry({ x: 40, y: 300, k: 1.18 }, 0);
    expect(c.step(at(100), AIR.hand, 0, CARRIED.ms)).toMatchObject({ x: 40, y: 300, k: 1.18 });
    c.step(at(110), AIR.hand, 45, CARRIED.ms);
    for (let t = 90; t <= 160; t += 10) expect(c.step(at(100 + t), AIR.hand, t, CARRIED.ms)).toMatchObject(at(100 + t));
  });
});
