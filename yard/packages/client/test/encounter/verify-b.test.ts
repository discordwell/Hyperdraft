// Regressions for the independent look at skin B (yard/VERIFY-client-b.md,
// 2026-12-03) that Node can check: the end-of-turn forecast's rows, and the
// red pencil ring on an elite lead.

import { describe, expect, it } from "vitest";
import { PENCIL_PAD, pencilPath } from "../../src/run/LeadCard.tsx";

/** Points along a path of M and C commands, `n` per curve. */
function samples(d: string, n = 40): { x: number; y: number }[] {
  const nums = (s: string) => s.split(/[ ,]+/).filter((x) => x !== "").map(Number);
  const parts = d.split(/(?=[MC])/);
  let at = { x: 0, y: 0 };
  const out: { x: number; y: number }[] = [];
  for (const part of parts) {
    const v = nums(part.slice(1));
    if (part[0] === "M") {
      at = { x: v[0]!, y: v[1]! };
      out.push(at);
      continue;
    }
    const [x1, y1, x2, y2, x3, y3] = v as [number, number, number, number, number, number];
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      out.push({ x: u * u * u * at.x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, y: u * u * u * at.y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3 });
    }
    at = { x: x3, y: y3 };
  }
  return out;
}

describe("the red pencil on an elite lead", () => {
  // Regression: stretched to a long title, the ring's stroke crossed its first letter ("TWELVE").
  it("never crosses the title's text, at any title size", () => {
    for (const w of [120, 200, 320, 480])
      for (const h of [24, 50, 76]) {
        const hits = samples(pencilPath(w, h)).filter((p) => p.x > PENCIL_PAD - 1.5 && p.x < w && p.y > -1.5 && p.y < h + 1.5);
        expect(hits, `${w}x${h}`).toEqual([]);
      }
  });
});
