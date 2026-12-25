// The room of SCP-3125 gives way (client/gives-way.tsx). The owner's ruling, BRIEF 5.168 (2026-12-25): “the world will occasionally
// flicker to show 3125's horrible native dimension”, never more than three flashes in a second, and not at all with motion off; and
// the little window on the sleeping computer (skin/computer.ts) goes exactly into its corner once in a fight.
import { describe, expect, it } from "vitest";
import { blinkBy, givesAt, nextIn } from "../gives-way.tsx";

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
});

