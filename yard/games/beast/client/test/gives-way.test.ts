// The room of SCP-3125 gives way (client/gives-way.tsx). The owner's ruling, BRIEF 5.168 (2026-12-25): “the world will occasionally
// flicker to show 3125's horrible native dimension”, never more than three flashes in a second, and not at all with motion off; and
// the little window on the sleeping computer (skin/computer.ts) goes exactly into its corner once in a fight.
import { describe, expect, it } from "vitest";
import { blinkBy, givesAt, nextIn } from "../gives-way.tsx";
import { saverAt } from "../skin/computer.ts";

const DICE = Array.from({ length: 11 }, (_, k) => k / 10);

describe("the room gives way", () => {
  it("is over within half a second, flashes no more than three times in any, and stays away for some seconds after", () => {
    for (const a of DICE) for (const b of DICE) for (const c of DICE) {
      const blink = blinkBy(a, b, c), on: number[] = [];
      let was = 0;
      for (let ms = 0; ms < 2000; ms += 5) { const now = givesAt(blink, ms) ?? 0; if (now > 0 && was === 0) on.push(ms); if (now > 0) expect(ms).toBeLessThanOrEqual(500); was = now; }
      expect(on.length).toBeGreaterThan(0);
      expect(on.length).toBeLessThanOrEqual(3);
    }
    for (const d of DICE) expect(nextIn(d)).toBeGreaterThan(1000);
  });

  it("changes slowly, and once, where nothing else moves", () => {
    let was = 0, turns = 0, up = true;
    for (let ms = 0; ms < 5000; ms += 16) { const now = givesAt({ for: 0, slow: true }, ms) ?? 0; expect(Math.abs(now - was)).toBeLessThan(0.05); if (up && now < was) { up = false; turns++; } else if (!up) expect(now).toBeLessThanOrEqual(was); was = now; }
    expect([turns, was]).toEqual([1, 0]);
  });
});

it("goes exactly into the corner of the sleeping screen once in a fight, in the first and in the second", () => {
  for (const fight of [0, 1] as const) {
    let times = 0, last = -1;
    for (let t = 0; t < 1200; t += 1 / 60) {
      const { x, y } = saverAt(t, fight), corner = Math.min(x, 1 - x) < 1e-3 && Math.min(y, 1 - y) < 1e-3;
      for (const at of [x, y]) { expect(at).toBeGreaterThanOrEqual(0); expect(at).toBeLessThanOrEqual(1); }
      if (corner && t - last > 1) { times++; last = t; } else if (corner) last = t;
    }
    expect(times, `fight ${fight}`).toBe(1);
  }
});
