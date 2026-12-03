// The layout holds (SPEC §16): at 1440 by 900, 1280 by 800 and 1024 by 768,
// with 1, 3 and 6 enemies, 3 and 5 steps, with and without the side column,
// and 5 and 10 cards, no two sibling regions overlap; ten cards each show at
// least 55 px; below 1024 by 700 the client asks for landscape.

import { describe, expect, it } from "vitest";
import { encounterLayout } from "../../src/shared/layout/encounter.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { frameFor, overlaps } from "../../src/shared/layout/screens.ts";

function noOverlaps(rs: Record<string, Rect>): string[] {
  const names = Object.keys(rs);
  const out: string[] = [];
  for (let i = 0; i < names.length; i++)
    for (let j = i + 1; j < names.length; j++) {
      const a = rs[names[i]!]!;
      const b = rs[names[j]!]!;
      // Touching edges are fine; a half-pixel from interpolation is not an overlap.
      const shrink = (r: Rect): Rect => ({ x: r.x + 0.5, y: r.y + 0.5, w: r.w - 1, h: r.h - 1 });
      if (overlaps(shrink(a), shrink(b))) out.push(`${names[i]} / ${names[j]}`);
    }
  return out;
}

describe("the encounter layout", () => {
  it("keeps every region apart at every size and count", () => {
    const problems: string[] = [];
    for (const [w, h] of [
      [1440, 900],
      [1280, 800],
      [1024, 768],
    ] as const) {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("frame");
      for (const enemies of [1, 3, 6])
        for (const steps of [3, 5])
          for (const side of [false, true])
            for (const hand of [1, 4, 5, 6, 10])
              for (const stalling of [false, true]) {
                const l = encounterLayout(f.frame, { enemies, steps, hand, side, nextTurn: 0, stalling, spendSlots: 2 });
                const at = `${w}x${h} e${enemies} s${steps} ${side ? "side" : ""} h${hand} ${stalling ? "stalling" : ""}`;
                const band: Record<string, Rect> = { title: l.titleBlock };
                l.steps.forEach((r, i) => (band[`step${i}`] = r));
                if (l.side !== null) band["side"] = l.side;
                const stage: Record<string, Rect> = { inPlay: l.inPlay, scene: l.scene, lane: l.intentLane, player: l.playerPlate };
                l.enemyPlates.forEach((r, i) => (stage[`plate${i}`] = r));
                for (const p of [
                  ...noOverlaps({ runBar: l.runBar, caseBand: l.caseBand, stage: l.stage, bottom: l.bottom }),
                  ...noOverlaps(band),
                  ...noOverlaps(stage),
                  ...noOverlaps(Object.fromEntries(l.bubbles.map((b, i) => [`bubble${i}`, b]))),
                  ...noOverlaps({ left: l.leftColumn, hand: l.hand, clip: l.clip }),
                ])
                  problems.push(`${at}: ${p}`);
                for (const r of l.handCards) if (r.x < l.hand.x - 0.5 || r.x + r.w > l.hand.x + l.hand.w + 0.5) problems.push(`${at}: a card leaves the hand row`);
                if (hand === 10) {
                  const shown = l.handCards[1]!.x - l.handCards[0]!.x;
                  if (shown < 55) problems.push(`${at}: a card shows ${shown} px`);
                }
                for (const p of l.enemyPlates) if (p.w < (w === 1024 ? 80 : 92)) problems.push(`${at}: plate ${p.w} wide`);
              }
    }
    expect(problems).toEqual([]);
  });

  it("asks for landscape below 1024 by 700", () => {
    expect(frameFor({ w: 900, h: 800 }).ok).toBe(false);
    expect(frameFor({ w: 1200, h: 650 }).ok).toBe(false);
    const big = frameFor({ w: 2880, h: 1800 });
    expect(big.ok && big.frame.scale).toBe(2);
  });
});

// Regression (2026-12-03): at 1024 SPEC §5.3's 108 px side column cut the optional step's reward and the rival's
// result mid-glyph. With 3 steps or fewer (every case with a side column) it takes the room the steps leave.
describe("the side column", () => {
  it("widens at 1024 when the steps leave room, and keeps its width at 1440", () => {
    const at = (w: number, h: number, steps: number) => {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("frame");
      return encounterLayout(f.frame, { enemies: 2, steps, hand: 5, side: true, nextTurn: 0, stalling: false, spendSlots: 2 });
    };
    const narrow = at(1024, 768, 3);
    expect(narrow.side!.w).toBeGreaterThanOrEqual(220);
    expect(narrow.steps.at(-1)!.x + narrow.steps.at(-1)!.w).toBeLessThanOrEqual(narrow.side!.x);
    expect(at(1024, 768, 5).side!.w).toBe(108);
    expect(at(1440, 900, 3).side!.w).toBe(176);
  });
});
