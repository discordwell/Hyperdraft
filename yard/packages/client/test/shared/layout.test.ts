// The layout holds (SPEC §16): at 1440 by 900, 1280 by 800, 1280 by 720 and
// 1024 by 768, with 1 to 6 enemies, 3 and 5 steps, with and without the side
// column, and 5 and 10 cards, no two sibling regions overlap; ten cards each
// show at least 55 px; below 1024 by 700 the client asks for landscape. The
// whole-picture stage keeps the maintainer's ruling (2026-12-03): the picture
// the screen's width behind everything, heads at 40% and feet at 82% of it, the
// hand over its bottom edge, and four to six enemies that keep their intents
// and plates and overlap by at most a fifth.

import { describe, expect, it } from "vitest";
import { ROW_OVERLAP, STAGE, encounterLayout, rowFit } from "../../src/shared/layout/encounter.ts";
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
      [1280, 720],
      [1024, 768],
    ] as const) {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("frame");
      for (const enemies of [1, 2, 3, 4, 5, 6])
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
                // Every enemy keeps its intent and plate inside its own slot.
                l.enemySlots.forEach((slot, i) => {
                  for (const [name, r] of [["bubble", l.bubbles[i]!], ["plate", l.enemyPlates[i]!]] as const)
                    if (r.x < slot.x - 0.5 || r.x + r.w > slot.x + slot.w + 0.5) problems.push(`${at}: enemy ${i + 1}'s ${name} leaves its slot`);
                });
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

const SIZES = [
  [1440, 900],
  [1280, 720],
  [1024, 768],
] as const;

function layoutAt(w: number, h: number, enemies: number) {
  const f = frameFor({ w, h });
  if (!f.ok) throw new Error("frame");
  return { f: f.frame, l: encounterLayout(f.frame, { enemies, steps: 3, hand: 5, side: false, nextTurn: 0, stalling: false, spendSlots: 2 }) };
}

describe("the whole-picture stage", () => {
  it("draws the picture the screen's width behind everything, its top never below the screen's and its bottom edge under the cards", () => {
    for (const [w, h] of SIZES) {
      const { f, l } = layoutAt(w, h, 3);
      expect(l.backdrop).toEqual({ x: 0, y: 0, w: f.size.w, h: f.size.h });
      expect(l.picture.x).toBe(0);
      expect(l.picture.w).toBe(f.size.w);
      expect(l.picture.h / l.picture.w).toBeCloseTo(941 / 1672, 6);
      expect(l.picture.y).toBeLessThanOrEqual(0);
      const cards = l.handCards[0]!;
      expect(l.picture.y + l.picture.h, `${w}x${h}`).toBeGreaterThanOrEqual(cards.y - 1);
      expect(l.picture.y + l.picture.h, `${w}x${h}`).toBeLessThan(cards.y + cards.h);
    }
  });

  it("stands the figures with heads at about 40% and feet at 82% of the picture, the detective at 0.17 of the width", () => {
    for (const [w, h] of SIZES) {
      const { l } = layoutAt(w, h, 3);
      const p = l.picture;
      expect(l.augie.feet.y).toBeCloseTo(p.y + STAGE.feet * p.h, 6);
      // At 40% where the lane leaves the room, a little lower where it does not (1280 by 720: 41.5%).
      const head = (l.augie.feet.y - l.augie.height - p.y) / p.h;
      expect(head, `${w}x${h}`).toBeGreaterThanOrEqual(STAGE.head - 1e-9);
      expect(head, `${w}x${h}`).toBeLessThan(STAGE.head + 0.02);
      expect(l.augie.feet.x).toBeCloseTo(0.17 * p.w, 6);
      expect(l.unit).toBe(p.h);
      for (const feet of l.enemyFeet) expect(feet.y).toBe(l.augie.feet.y);
    }
  });

  it("puts one to three enemies at 0.62, 0.77 and 0.92 of the width, as the art review composes them", () => {
    for (const [w, h] of SIZES)
      for (const n of [1, 2, 3]) {
        const { l } = layoutAt(w, h, n);
        expect(l.enemyFeet.map((p) => p.x / w)).toEqual([0.62, 0.77, 0.92].slice(0, n).map((x) => expect.closeTo(x, 6)));
      }
  });

  it("puts every plate under its figure's feet and above the bottom band, and the intent lane over the heads under the case band", () => {
    for (const [w, h] of SIZES)
      for (const n of [1, 3, 6]) {
        const { l } = layoutAt(w, h, n);
        const at = `${w}x${h} e${n}`;
        for (const p of [l.playerPlate, ...l.enemyPlates]) {
          expect(p.y, at).toBeGreaterThan(l.augie.feet.y);
          expect(p.y + p.h, at).toBeLessThanOrEqual(l.bottom.y);
        }
        expect(l.intentLane.y, at).toBeGreaterThanOrEqual(l.caseBand.y + l.caseBand.h);
        expect(l.ceiling, at).toBeGreaterThan(l.intentLane.y);
        expect(l.ceiling, at).toBeLessThan(l.augie.feet.y - l.augie.height * 0.8);
      }
  });

  // Regression (2026-12-03, VERIFY-client-b defect 2): under the case band the lane was pushed down over the heads,
  // and a bubble's third line covered the Goon's face at 1280 by 720 (lane 154 to 208, heads at 189).
  it("keeps every head under the whole intent lane, the lane under the case band", () => {
    for (const [w, h] of [...SIZES, [1280, 800], [1366, 768]] as const)
      for (const n of [1, 3, 6]) {
        const { l } = layoutAt(w, h, n);
        const at = `${w}x${h} e${n}`;
        const lane = l.intentLane;
        expect(lane.y, at).toBeGreaterThanOrEqual(l.caseBand.y + l.caseBand.h);
        expect(l.ceiling, at).toBeGreaterThanOrEqual(lane.y + lane.h);
        // Augie, and every enemy of his height, stands with his head at or under the ceiling.
        expect(l.augie.feet.y - l.augie.height, at).toBeGreaterThanOrEqual(l.ceiling - 1e-9);
        for (const b of l.bubbles) expect(b.y + b.h, at).toBeLessThanOrEqual(l.ceiling);
      }
  });

  // Regression (2026-12-03, VERIFY-client-b defects 1 and 2): the row of slot numbers over the cards took 22 px of the
  // stack; the numbers are a badge on each card's corner now, 6 px above it.
  it("starts the bottom band 10 px over the cards, so the plates and the lane keep the room", () => {
    for (const [w, h] of SIZES) {
      const { l } = layoutAt(w, h, 3);
      expect(l.handCards[0]!.y - l.bottom.y, `${w}x${h}`).toBe(10);
    }
  });

  // Measured on the style B stand-in finals (notes/client-stage-b.notes.md): each idle's reach left and right of its
  // feet at 1440 by 900, in px. A rat's body runs far ahead of its feet, so a row is fitted pair by pair.
  const IDLE_AT_1440: Readonly<Record<string, readonly [number, number]>> = {
    sewer_rat: [189, 53],
    pickpocket: [85, 95],
    goon: [74, 90],
    ragpicker: [80, 87],
    big_sal: [96, 112],
    ragman: [102, 163],
    peacoat: [113, 119],
    mugger: [109, 62],
    nightbird: [49, 65],
  };

  it("fits one to six of any enemies so neighbours overlap by at most a fifth of the narrower", () => {
    const problems: string[] = [];
    const ids = Object.keys(IDLE_AT_1440);
    for (const [w, h] of SIZES)
      for (const n of [1, 2, 3, 4, 5, 6])
        for (let start = 0; start < ids.length; start++) {
          const { l } = layoutAt(w, h, n);
          const k = w / 1440;
          // Every rotation of the cast, so each pair of kinds stands side by side somewhere.
          const row = l.enemyFeet.map((p, i) => {
            const [left, right] = IDLE_AT_1440[ids[(start + i) % ids.length]!]!;
            return { x: p.x, left: left * k, right: right * k };
          });
          const fit = rowFit(row);
          for (let i = 1; i < row.length; i++) {
            const a = row[i - 1]!;
            const b = row[i]!;
            const overlap = (a.right + b.left) * fit - (b.x - a.x);
            const narrower = Math.min(a.left + a.right, b.left + b.right) * fit;
            if (overlap > ROW_OVERLAP * narrower + 0.01) problems.push(`${w}x${h} e${n}: ${ids[(start + i - 1) % ids.length]} then ${ids[(start + i) % ids.length]} overlap ${overlap.toFixed(1)} of ${narrower.toFixed(1)}`);
          }
          if (n === 1 && fit !== 1) problems.push(`${w}x${h}: a lone enemy shrinks`);
        }
    expect(problems).toEqual([]);
  });
});
