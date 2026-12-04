// The layout holds (SPEC §16): at 1440 by 900, 1280 by 800, 1280 by 720 and
// 1024 by 768, with 1 to 6 enemies, 3 and 5 steps, with and without the side
// column, and 5 and 10 cards, no two sibling regions overlap; ten cards each
// show at least 55 px; below 1024 by 700 the client asks for landscape. The
// whole-picture stage keeps the maintainer's ruling (2026-12-03): the picture
// the screen's width behind everything, heads at 40% and feet at 82% of it, the
// hand over its bottom edge, and four to six enemies that keep their intents
// and plates and overlap by at most a fifth. Each enemy's intent chips stand
// over its head, or beside a big one's, and over no face (ui-v2 D1; audit 5.3
// C1: "Big enemies keep their size and their chips stay clear of every face").

import { describe, expect, it } from "vitest";
import type { ChipSlot, EncounterLayout } from "../../src/shared/layout/encounter.ts";
import { CHIP_H, HEAD, MAX_TOP_CUT, ROW_OVERLAP, STAGE, encounterLayout, rowFit } from "../../src/shared/layout/encounter.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { frameFor, overlaps, right } from "../../src/shared/layout/screens.ts";

/** The room a row of chips may take: its stretch, one chip tall, standing on its foot. */
const chipRect = (l: EncounterLayout, c: ChipSlot): Rect => ({ x: c.x, y: c.foot - CHIP_H * l.u, w: c.w, h: CHIP_H * l.u });

/** Every figure's face, under the lane or in it (HEAD's box, scaled by its height). */
const faces = (l: EncounterLayout): Rect[] => l.enemyFeet.map((p, i) => ({ x: p.x - HEAD.ahead * l.enemyHeights[i]!, y: p.y - l.enemyHeights[i]!, w: (HEAD.ahead + HEAD.behind) * l.enemyHeights[i]!, h: HEAD.deep * l.enemyHeights[i]! }));

/** n enemies of the detective's height. */
const normal = (n: number): number[] => Array.from({ length: n }, () => 1);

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
            for (const hand of [1, 4, 5, 6, 10]) {
                const l = encounterLayout(f.frame, { heights: normal(enemies), tallest: 1, steps, hand, side, spendSlots: 2 });
                const at = `${w}x${h} e${enemies} s${steps} ${side ? "side" : ""} h${hand}`;
                const band: Record<string, Rect> = { title: l.titleBlock };
                l.steps.forEach((r, i) => (band[`step${i}`] = r));
                if (l.side !== null) band["side"] = l.side;
                const stage: Record<string, Rect> = { inPlay: l.inPlay, scene: l.scene, lane: l.intentLane, player: l.playerPlate };
                l.enemyPlates.forEach((r, i) => (stage[`plate${i}`] = r));
                for (const p of [
                  ...noOverlaps({ runBar: l.runBar, caseBand: l.caseBand, stage: l.stage, bottom: l.bottom }),
                  ...noOverlaps(band),
                  ...noOverlaps(stage),
                  ...noOverlaps(Object.fromEntries(l.chips.map((c, i) => [`chips${i}`, chipRect(l, c)]))),
                  ...noOverlaps({ left: l.leftColumn, hand: l.hand, clip: l.clip }),
                ])
                  problems.push(`${at}: ${p}`);
                for (const r of l.handCards) if (r.x < l.hand.x - 0.5 || r.x + r.w > l.hand.x + l.hand.w + 0.5) problems.push(`${at}: a card leaves the hand row`);
                if (hand === 10) {
                  const shown = l.handCards[1]!.x - l.handCards[0]!.x;
                  if (shown < 55) problems.push(`${at}: a card shows ${shown} px`);
                }
                for (const p of l.enemyPlates) if (p.w < (w === 1024 ? 80 : 92)) problems.push(`${at}: plate ${p.w} wide`);
                // Every enemy keeps its chips and plate inside its own slot.
                l.enemySlots.forEach((slot, i) => {
                  for (const [name, r] of [["chips", chipRect(l, l.chips[i]!)], ["plate", l.enemyPlates[i]!]] as const)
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
      return encounterLayout(f.frame, { heights: normal(2), tallest: 1, steps, hand: 5, side: true, spendSlots: 2 });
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
  return { f: f.frame, l: encounterLayout(f.frame, { heights: normal(enemies), tallest: 1, steps: 3, hand: 5, side: false, spendSlots: 2 }) };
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

  // The maintainer's ruling (2026-12-03), replacing "a background is shown whole": "the picture keeps its full width
  // and its bottom, and up to 12% of its top may stand behind the run bar and case band". At 1280 by 720 the stack
  // under the feet asked for 12.04%; the plates give up the third of a pixel.
  it("cuts at most 12% off the picture's top, and never its sides or its foot, at every size and count", () => {
    const cuts: string[] = [];
    for (const [w, h] of [...SIZES, [1280, 800], [1366, 768], [1600, 900], [1920, 1080]] as const) {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("frame");
      for (const enemies of [1, 3, 6])
        for (const tallest of [1, 1.5]) {
          const l = encounterLayout(f.frame, { heights: normal(enemies), tallest, steps: 5, hand: 10, side: true, spendSlots: 3 });
          const at = `${w}x${h} e${enemies} t${tallest}`;
          const cut = -l.picture.y / l.picture.h;
          cuts.push(`${w}x${h} ${(cut * 100).toFixed(2)}%`);
          expect(cut, at).toBeLessThanOrEqual(MAX_TOP_CUT + 1e-9);
          expect(MAX_TOP_CUT).toBe(0.12);
          // The sides: the picture is the box's width from its left edge. The foot: its bottom edge is on the screen.
          expect([l.picture.x, l.picture.w], at).toEqual([0, f.frame.size.w]);
          expect(l.picture.y + l.picture.h, at).toBeLessThanOrEqual(f.frame.size.h);
          // The plates still stand between the feet and the bottom band.
          for (const p of l.enemyPlates) {
            expect(p.y, at).toBeGreaterThan(l.augie.feet.y);
            expect(p.y + p.h, at).toBeLessThanOrEqual(l.bottom.y);
          }
        }
    }
    expect(new Set(cuts)).toContain("1280x720 12.00%");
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

  it("puts every plate under its figure's feet and above the bottom band, and the intent lane, one chip tall, over the heads under the case band", () => {
    for (const [w, h] of SIZES)
      for (const n of [1, 3, 6]) {
        const { l } = layoutAt(w, h, n);
        const at = `${w}x${h} e${n}`;
        for (const p of [l.playerPlate, ...l.enemyPlates]) {
          expect(p.y, at).toBeGreaterThan(l.augie.feet.y);
          expect(p.y + p.h, at).toBeLessThanOrEqual(l.bottom.y);
        }
        expect(l.intentLane.y, at).toBeGreaterThanOrEqual(l.caseBand.y + l.caseBand.h);
        expect(l.intentLane.h, at).toBeCloseTo(CHIP_H * l.u, 6);
        expect(l.ceiling, at).toBeGreaterThan(l.intentLane.y);
        expect(l.ceiling, at).toBeLessThan(l.augie.feet.y - l.augie.height * 0.8);
      }
  });

  // Regression (2026-12-03, VERIFY-client-b defect 2): under the case band the lane was pushed down over the heads,
  // and a bubble's third line covered the Goon's face at 1280 by 720 (lane 154 to 208, heads at 189).
  it("keeps every head under the whole intent lane, the lane under the case band, and each row of chips over its head", () => {
    for (const [w, h] of [...SIZES, [1280, 800], [1366, 768]] as const)
      for (const n of [1, 3, 6]) {
        const { l } = layoutAt(w, h, n);
        const at = `${w}x${h} e${n}`;
        const lane = l.intentLane;
        expect(lane.y, at).toBeGreaterThanOrEqual(l.caseBand.y + l.caseBand.h);
        expect(l.ceiling, at).toBeGreaterThanOrEqual(lane.y + lane.h);
        // Augie, and every enemy of his height, stands with his head at or under the ceiling.
        expect(l.augie.feet.y - l.augie.height, at).toBeGreaterThanOrEqual(l.ceiling - 1e-9);
        l.chips.forEach((c, i) => {
          expect(c.foot, at).toBeLessThanOrEqual(l.augie.feet.y - l.enemyHeights[i]! + 1e-9);
          expect(c.foot - CHIP_H * l.u, at).toBeGreaterThanOrEqual(lane.y - 1e-9);
        });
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

  // The story's sizes (VERIFY-client-b defect 6; the maintainer's ruling, 2026-12-03): a big enemy's head may rise into
  // the intent lane, so Big Sal (1.2 of the detective) and the Peacoat (1.5) loom. The maintainer asked for at least
  // 1.15 and 1.3 at 1440 by 900 and 1280 by 720, and as near as the room allows at 1024 by 768.
  const SAL = 1.2;
  const PEACOAT = 1.5;
  const FIGHTS: readonly (readonly [string, readonly number[], number])[] = [
    ["Big Sal alone", [SAL], SAL],
    ["Big Sal and his Goons", [SAL, 1, 1], SAL],
    ["Big Sal between two Goons", [1, SAL, 1], SAL],
    ["two Pickpockets before the Peacoat comes down", [1, 1], PEACOAT],
    ["the Peacoat's fight", [1, 1, PEACOAT], PEACOAT],
    ["a Pickpocket and the Peacoat", [1, PEACOAT], PEACOAT],
    ["a crowd round the Peacoat", [1, 1, PEACOAT, 1, 1, 0.4], PEACOAT],
  ];
  const fight = (w: number, h: number, heights: readonly number[], tallest: number) => {
    const f = frameFor({ w, h });
    if (!f.ok) throw new Error("frame");
    return encounterLayout(f.frame, { heights, tallest, steps: 4, hand: 5, side: false, spendSlots: 2 });
  };

  it("stands Big Sal at 1.2 of the detective and the Peacoat at 1.3 or more, their heads under the case band", () => {
    const reached: Record<string, number> = {};
    for (const [w, h] of SIZES)
      for (const [name, heights, tallest] of FIGHTS) {
        const l = fight(w, h, heights, tallest);
        const at = `${w}x${h} ${name}`;
        heights.forEach((share, i) => {
          const ratio = l.enemyHeights[i]! / l.augie.height;
          if (share === SAL) expect(ratio, at).toBeCloseTo(SAL, 6);
          if (share === PEACOAT) {
            expect(ratio, at).toBeGreaterThanOrEqual(w === 1024 ? 1.45 : 1.3);
            reached[`${w}x${h}`] = ratio;
          }
          if (share <= 1) expect(ratio, at).toBeCloseTo(share, 6);
          // Every head under the case band; a head of the detective's height or less under the whole lane.
          const top = l.augie.feet.y - l.enemyHeights[i]!;
          expect(top, at).toBeGreaterThanOrEqual(l.intentLane.y - 1e-9);
          if (share <= 1) expect(top, at).toBeGreaterThanOrEqual(l.ceiling - 1e-9);
        });
        // Every figure, Augie included, at most an eighth under the ruling's height.
        expect(l.augie.height / ((STAGE.feet - STAGE.head) * l.unit), at).toBeGreaterThanOrEqual(0.875 - 1e-9);
        // The case's tallest sets the scale before he arrives: the Pickpockets stand as small on turn 1 as after.
        if (tallest === PEACOAT) expect(l.augie.height, at).toBeCloseTo(fight(w, h, [1, 1, PEACOAT], PEACOAT).augie.height, 6);
      }
    expect(reached["1440x900"]).toBeCloseTo(1.35, 2);
    expect(reached["1280x720"]).toBeCloseTo(1.323, 2);
    expect(reached["1024x768"]).toBeCloseTo(1.5, 2);
  });

  it("keeps a fight with no big enemy at the ruling's sizes", () => {
    for (const [w, h] of SIZES) {
      const plain = fight(w, h, [1, 1, 1], 1);
      expect(plain.augie.height).toBeCloseTo(layoutAt(w, h, 3).l.augie.height, 6);
      expect(plain.heads).toEqual([null, null, null]);
    }
  });

  it("lays no chips over a face or over another enemy's chips, and stands each row over its own enemy or beside its big head", () => {
    const problems: string[] = [];
    for (const [w, h] of SIZES)
      for (const [name, heights, tallest] of FIGHTS) {
        const l = fight(w, h, heights, tallest);
        const at = `${w}x${h} ${name}`;
        const lane = l.intentLane;
        const fs = faces(l);
        l.chips.forEach((c, i) => {
          const r = chipRect(l, c);
          // A stretch narrower than one chip with its number is a crowd Act 1 never deals (six round the Peacoat at 1024).
          if (c.w < 60 && !(heights.length > 3 && w === 1024)) problems.push(`${at}: chips ${i + 1} have ${c.w.toFixed(0)} px`);
          if (c.x < right(l.scene) || c.x + c.w > w - 8 + 1e-9) problems.push(`${at}: chips ${i + 1} leave the lane's width`);
          if (r.y < lane.y - 1e-9) problems.push(`${at}: chips ${i + 1} rise over the case band`);
          l.chips.forEach((o, j) => {
            if (j > i && overlaps(r, chipRect(l, o))) problems.push(`${at}: chips ${i + 1} and ${j + 1} overlap`);
          });
          fs.forEach((face, j) => {
            if (overlaps(r, face)) problems.push(`${at}: chips ${i + 1} cover enemy ${j + 1}'s face`);
          });
          const head = l.heads[i];
          if (head === null || head === undefined) {
            // Over its own feet, standing on its head.
            if (c.align !== "centre" || c.over !== l.enemyFeet[i]!.x) problems.push(`${at}: chips ${i + 1} are not over their enemy`);
            // In a crowd of six round the Peacoat at 1024 (a fight Act 1 never deals) the lane is shared out evenly and only order is kept.
            if ((c.x > c.over || c.x + c.w < c.over) && !(heights.length > 3 && w === 1024)) problems.push(`${at}: chips ${i + 1}'s stretch misses their enemy's feet`);
            if (Math.abs(c.foot - Math.max(lane.y + lane.h, l.augie.feet.y - l.enemyHeights[i]! - 4)) > 1e-6) problems.push(`${at}: chips ${i + 1} do not stand on their head`);
          } else if (r.x + r.w > head.x && r.x < head.x + head.w) problems.push(`${at}: enemy ${i + 1}'s chips are not beside its head`);
          else if (!((c.align === "end" && c.x + c.w <= head.x + 1e-9) || (c.align === "start" && c.x >= head.x + head.w - 1e-9))) problems.push(`${at}: enemy ${i + 1}'s chips do not stand against its head`);
        });
        heights.forEach((share, i) => {
          if (share > 1 && l.heads[i] === null) problems.push(`${at}: enemy ${i + 1}'s head is not in the lane`);
        });
        // The head box is what the art's head is measured as (HEAD), scaled by the figure's height.
        l.heads.forEach((head, i) => {
          if (head === null) return;
          const hh = l.enemyHeights[i]!;
          expect(head.x, at).toBeCloseTo(l.enemyFeet[i]!.x - HEAD.ahead * hh, 6);
          expect(head.w, at).toBeCloseTo((HEAD.ahead + HEAD.behind) * hh, 6);
        });
      }
    expect(problems).toEqual([]);
  });

  it("stands a rat's chips over the rat, under the lane", () => {
    for (const [w, h] of SIZES) {
      const l = fight(w, h, [0.4, 0.4, 0.4, 0.4, 0.4, 0.4], 0.4);
      for (const [i, c] of l.chips.entries()) {
        const top = l.augie.feet.y - l.enemyHeights[i]!;
        expect(c.foot, `${w}x${h}`).toBeCloseTo(top - 4, 6);
        expect(c.foot - CHIP_H * l.u, `${w}x${h}`).toBeGreaterThan(l.intentLane.y + l.intentLane.h);
      }
    }
  });

  it("puts Big Sal's chips on the side he faces when he stands first, and beside his head between two Goons", () => {
    for (const [w, h] of SIZES) {
      const first = fight(w, h, [SAL, 1, 1], SAL);
      expect(first.chips[0]!.x + first.chips[0]!.w, `${w}x${h}`).toBeLessThanOrEqual(first.heads[0]!.x);
      expect(first.chips[0]!.align).toBe("end");
      const between = fight(w, h, [1, SAL, 1], SAL);
      expect(between.chips[1]!.x + between.chips[1]!.w, `${w}x${h}`).toBeLessThanOrEqual(between.heads[1]!.x);
      // The Goon on his left gives way: its stretch slides left, still over its own feet.
      const goon = between.chips[0]!;
      expect(goon.x).toBeLessThan(between.enemyFeet[0]!.x);
      expect(goon.x + goon.w).toBeGreaterThan(between.enemyFeet[0]!.x);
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
