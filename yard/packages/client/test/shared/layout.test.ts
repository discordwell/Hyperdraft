// The layout holds (SPEC §16): at 1440 by 900, 1280 by 800, 1280 by 720 and
// 1024 by 768, with 1 to 9 enemies and 5 and 10 cards, no two sibling regions
// overlap and the case band's panel stays in its strip; ten cards each
// show at least 55 px; below 1024 by 700 the client asks for landscape. The
// whole-picture stage keeps the maintainer's ruling (2026-12-03): the picture
// the screen's width behind everything, heads at 40% and feet at 82% of it, the
// hand over its bottom edge, and four to six enemies that keep their intents
// and plates and overlap by at most a fifth. Each enemy's intent chips stand
// over its head, or beside a big one's, and over no face (ui-v2 D1; audit 5.3
// C1: "Big enemies keep their size and their chips stay clear of every face").

import { closedAt } from "../../src/shared/layout/closed.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { noir } from "@yard/content-noir";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { enemyShare } from "../../src/shared/layout/figures.ts";
import { describe, expect, it } from "vitest";
import type { ChipSlot, EncounterLayout } from "../../src/shared/layout/encounter.ts";
import { CHIP_H, HEAD, MAX_TOP_CUT, PAYS, RAIL, ROW_OVERLAP, STAGE, encounterLayout, rowFit } from "../../src/shared/layout/encounter.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { frameFor, frameOf, overlaps, right } from "../../src/shared/layout/screens.ts";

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

/** The idle's breathing at its top (skin `motion.breathScale`): chips stand clear of it. */
const BREATH = skin.motion.breathScale;

describe("the encounter layout", () => {
  it("seats one over the floor where his seat is, under the menu, his chip and his plate still his own", () => {
    for (const [w, h, under] of [[1440, 900, "menu"], [1280, 720, "menu"], [1728, 934, "menu"], [844, 390, "edge"]] as const) {
      const f = frameOf({ w, h });
      if (!f.ok) throw new Error("frame");
      const counts = { heights: [0.7], tallest: 1, hand: 5, spendSlots: 2, augie: STAGE.detectiveX };
      const [stood, l] = [encounterLayout(f.frame, counts), encounterLayout(f.frame, { ...counts, seats: [{ x: 0.65, lift: 0.3 }] })];
      const at = `${w}x${h}`;
      const [feet, head] = [l.enemyFeet[0]!, l.enemyFeet[0]!.y - l.enemyHeights[0]!];
      expect(feet.x / l.picture.w, at).toBeCloseTo(0.65, 6);
      expect(Math.abs(l.floor - feet.y - 0.3 * l.picture.h), at).toBeLessThan(20);
      expect(head, at).toBeGreaterThan(under === "menu" ? l.runBar.y + l.runBar.h : 0);
      expect(l.enemyHeights[0]! / stood.enemyHeights[0]!, at).toBeGreaterThan(0.75);
      expect([l.chips[0]!.over, l.enemyPlates[0]!.y, l.augie], at).toEqual([feet.x, stood.enemyPlates[0]!.y, stood.augie]);
    }
  });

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
      // Rule 185 (the retuning, 2026-12-05): rooms met from day 9 hold up to nine (rats swarming in the cellars).
      for (const enemies of [1, 2, 3, 4, 5, 6, 7, 8, 9])
            for (const hand of [1, 4, 5, 6, 8, 10]) {
                const l = encounterLayout(f.frame, { heights: normal(enemies), tallest: 1, hand, spendSlots: 2, augie: STAGE.detectiveX });
                const at = `${w}x${h} e${enemies} h${hand}`;
                // The band's panel stands inside its strip, under the run bar, with its tabs' room under it.
                if (l.band.y < l.caseBand.y || l.band.y + l.band.h > l.caseBand.y + l.caseBand.h || l.band.x + l.band.w > l.caseBand.w) problems.push(`${at}: the band's panel leaves its strip`);
                const stage: Record<string, Rect> = { inPlay: l.inPlay, scene: l.scene, lane: l.intentLane, player: l.playerPlate };
                l.enemyPlates.forEach((r, i) => (stage[`plate${i}`] = r));
                for (const p of [
                  ...noOverlaps({ runBar: l.runBar, caseBand: l.caseBand, stage: l.stage, bottom: l.bottom }),
                  ...noOverlaps(stage),
                  ...noOverlaps(Object.fromEntries(l.chips.map((c, i) => [`chips${i}`, chipRect(l, c)]))),
                  ...noOverlaps({ left: l.leftColumn, hand: l.hand, clip: l.clip }),
                ])
                  problems.push(`${at}: ${p}`);
                for (const r of l.handCards) if (r.x < l.hand.x - 0.5 || r.x + r.w > l.hand.x + l.hand.w + 0.5) problems.push(`${at}: a card leaves the hand row`);
                // Regression (the owner's screen, 1728 by 934, whose box is 1440 by 900): from six cards on each covered
                // the next one's words. None covers another, all are as wide as each other, and the row has the room for
                // the one that stands up: it is larger than any lies, and beside it none is covered either.
                const [first, step] = [l.handCards[0]!, hand === 1 ? l.card.w : l.handCards[1]!.x - l.handCards[0]!.x];
                if (step < first.w) problems.push(`${at}: a card covers another`);
                if (l.handCards.some((r) => Math.abs(r.w - first.w) > 0.01)) problems.push(`${at}: a card is narrower than its neighbour`);
                if (l.raisedW < 1.15 * first.w) problems.push(`${at}: the card that stands up is ${l.raisedW} wide, one that lies ${first.w}`);
                if (hand * step + l.raisedW - first.w > l.hand.w + 6.5) problems.push(`${at}: no room beside the card that stands up`);
                // Up to six keep a plate readable at a glance; seven to nine take their slots (narrower, never on each other).
                if (enemies <= 6) for (const p of l.enemyPlates) if (p.w < (w === 1024 ? 80 : 92)) problems.push(`${at}: plate ${p.w} wide`);
                // Every enemy keeps its chips and plate inside its own slot.
                l.enemySlots.forEach((slot, i) => {
                  for (const [name, r] of [["chips", chipRect(l, l.chips[i]!)], ["plate", l.enemyPlates[i]!]] as const)
                    if (r.x < slot.x - 0.5 || r.x + r.w > slot.x + slot.w + 0.5) problems.push(`${at}: enemy ${i + 1}'s ${name} leaves its slot`);
                });
              }
    }
    expect(problems).toEqual([]);
  });

  // Regression (a run by hand, 2026-12-22): in the Steward's Report the cards in play lay over "Nobody beaten down 28-48",
  // the one thing that fight is about, and moved under it they lay on his face.
  // And in Both Sides of the Street they lay over Harlan Dunne, who stands by behind him.
  it("lists the cards in play under what the case pays, and never on the detective's face or on whoever stands by", () => {
    for (const [w, h] of [[1728, 934], [1366, 768], [1440, 900], [1024, 768]] as const) {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("frame");
      for (const pays of [0, 1, 2, 3, 4])
        for (const [x, by] of [[0.06], [0.08], [0.15], [STAGE.detectiveX], [0.4], [0.2, 0.05], [STAGE.detectiveX, 0.05]] as const) {
          const l = encounterLayout(f.frame, { heights: normal(3), tallest: 1, hand: 5, spendSlots: 2, augie: x, pays, ...(by === undefined ? {} : { by: [by] }) });
          const stands = by === undefined ? {} : { stands: { x: by * w - 0.1 * l.augie.height, y: l.augie.feet.y - l.augie.height, w: 0.2 * l.augie.height, h: 0.2 * l.augie.height } };
          const at = `${w}x${h}, ${pays} lines, he stands at ${x}`;
          const listFoot = pays === 0 ? 0 : l.band.y + l.band.h + (PAYS.tabs + 2 * PAYS.pad + pays * PAYS.line + (pays - 1) * PAYS.gap) * l.u;
          expect(l.inPlay.y, at).toBeGreaterThan(listFoot);
          const head = { x: l.augie.feet.x - 0.1 * l.augie.height, y: l.augie.feet.y - l.augie.height, w: 0.2 * l.augie.height, h: 0.2 * l.augie.height };
          expect(noOverlaps({ inPlay: { ...l.inPlay, h: Math.max(l.inPlay.h, RAIL.row) }, head, ...stands, scene: l.scene, lane: l.intentLane }).filter((p) => p.includes("inPlay")), at).toEqual([]);
        }
    }
  });

  // Regression (a whole run on Hard, 2026-12-22): three who owed one lay on the odd rule's first words and on the first
  // card in play. Every one of them has a place of its own with the most of everything on the screen.
  it("keeps whoever owes you one off the cards in play, the plates and the heading", () => {
    const wrong: string[] = [];
    for (const [w, h] of [[1728, 934], [1440, 900], [1280, 720], [1024, 768], [844, 390], [712, 360]] as const) {
      const f = frameOf({ w, h });
      if (!f.ok) throw new Error("frame");
      for (const owed of [1, 3, 6])
        for (const inPlay of [0, 6])
          for (const enemies of [1, 3, 6])
            for (const x of [0.06, 0.12, STAGE.detectiveX, 0.3, 0.4]) {
              const l = encounterLayout(f.frame, { heights: normal(enemies), tallest: 1, hand: 5, spendSlots: 2, augie: x, owed, inPlay });
              const at = `${w}x${h}, ${owed} owe, ${inPlay} in play, ${enemies} men, he stands at ${x}`;
              expect(l.favors, at).toHaveLength(owed);
              expect(l.favors[0]!.h, at).toBeGreaterThan(22);
              const all: Record<string, Rect> = { runBar: l.runBar, player: l.playerPlate, bottom: l.bottom, column: l.leftColumn, ...(inPlay === 0 ? {} : { inPlay: l.inPlay }) };
              l.favors.forEach((r, i) => (all[`favor${i}`] = r));
              if (l.favorsHead !== null) all["heading"] = l.favorsHead;
              l.enemyPlates.forEach((r, i) => (all[`plate${i}`] = r));
              for (const p of noOverlaps(all)) if (/favor|heading|inPlay/.test(p)) wrong.push(`${at}: ${p}`);
              // On the lowest phones the pile of cards gone leaves the count of those in play one place: over his back, short of his middle.
              if (l.phone === true && x >= STAGE.detectiveX && right(l.inPlay) > (h > 375 ? l.augieBack + 8 : l.augie.feet.x + 4)) wrong.push(`${at}: inPlay lies on him`);
            }
    }
    expect(wrong.slice(0, 12)).toEqual([]);
  });

  it("fits the whole box in any window down to 60% of it, and asks for landscape below that", () => {
    const big = frameFor({ w: 2880, h: 1800 });
    expect(big.ok && big.frame.scale).toBe(2);
    // Regression (2026-12-06, BRIEF 5.12: "The side button to move on sometimes was clipped."): 1920 by 720 took a box
    // 720 high, shorter than any layout, and clipped the bottom of every screen; under 700 high only the ask showed.
    for (const w of [819, 900, 1024, 1152, 1280, 1440, 1536, 1680, 1920, 2560])
      for (const h of [480, 545, 600, 650, 700, 720, 768, 800, 900, 1080, 1200, 1440]) {
        const f = frameFor({ w, h });
        if (!f.ok) throw new Error(`${w}x${h} asks for landscape`);
        const { size, scale, offset } = f.frame;
        expect(size.w, `${w}x${h}`).toBeGreaterThanOrEqual(1024);
        expect(size.h, `${w}x${h}`).toBeGreaterThanOrEqual(768);
        expect(offset.x, `${w}x${h}`).toBeGreaterThanOrEqual(-0.001);
        expect(offset.y, `${w}x${h}`).toBeGreaterThanOrEqual(-0.001);
        expect(offset.x + size.w * scale, `${w}x${h}`).toBeLessThanOrEqual(w + 0.001);
        expect(offset.y + size.h * scale, `${w}x${h}`).toBeLessThanOrEqual(h + 0.001);
      }
    // Between the two design sizes the box is the window, unscaled.
    const mid = frameFor({ w: 1280, h: 800 });
    expect(mid.ok && mid.frame).toMatchObject({ size: { w: 1280, h: 800 }, scale: 1, offset: { x: 0, y: 0 } });
    expect(frameFor({ w: 390, h: 844 }).ok).toBe(false);
    expect(frameFor({ w: 1200, h: 400 }).ok).toBe(false);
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
  return { f: f.frame, l: encounterLayout(f.frame, { heights: normal(enemies), tallest: 1, hand: 5, spendSlots: 2, augie: STAGE.detectiveX }) };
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
  // A window wider than 1440's shape is filled to its edges (2026-12-22) and its picture is larger with it: there the top
  // gives up to a quarter, and the plates none of their height. (Harrow's hand, 2026-12-23: a card that serves the open
  // step stands over the row, and the plates over that; the bar that covered the picture's top is gone.)
  it("cuts at most a fifth off the picture's top, and never its sides or its foot, at every size and count", () => {
    const cuts: string[] = [];
    const plateAt1440 = layoutAt(1440, 900, 1).l.enemyPlates[0]!.h;
    for (const [w, h] of [...SIZES, [1280, 800], [1366, 768], [1600, 900], [1728, 934], [1920, 1080]] as const) {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("frame");
      for (const enemies of [1, 3, 6])
        for (const tallest of [1, 1.5]) {
          const l = encounterLayout(f.frame, { heights: normal(enemies), tallest, hand: 10, spendSlots: 3, augie: STAGE.detectiveX });
          const at = `${w}x${h} e${enemies} t${tallest}`;
          const cut = -l.picture.y / l.picture.h;
          cuts.push(`${w}x${h} ${(cut * 100).toFixed(2)}%`);
          expect(cut, at).toBeLessThanOrEqual((f.frame.size.w > 1440 ? 0.25 : MAX_TOP_CUT) + 1e-9);
          expect(MAX_TOP_CUT).toBe(0.2);
          if (f.frame.size.w > 1440) expect(l.enemyPlates[0]!.h, at).toBeCloseTo(plateAt1440, 6);
          // The sides: the picture is the box's width from its left edge. The foot: its bottom edge is on the screen.
          expect([l.picture.x, l.picture.w], at).toEqual([0, f.frame.size.w]);
          expect(l.picture.y + l.picture.h, at).toBeLessThanOrEqual(f.frame.size.h);
          // A closed case lies on the table, whole, and on nobody. Regression (a reviewer's film, 2026-12-23): on his hat.
          const { file } = closedAt(f.frame.size);
          expect(file.y, at).toBeGreaterThan(l.augie.feet.y);
          expect(file.y + file.h, at).toBeLessThanOrEqual(f.frame.size.h);
          // The plates still stand between the feet and the bottom band.
          for (const p of l.enemyPlates) {
            expect(p.y, at).toBeGreaterThan(l.augie.feet.y);
            expect(p.y + p.h, at).toBeLessThanOrEqual(l.bottom.y);
          }
        }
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
  it("starts the bottom band over a card that stands up, so the plates and the lane keep the room", () => {
    for (const [w, h] of SIZES) {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("frame");
      const l = encounterLayout(f.frame, { heights: [1, 1, 1], tallest: 1, hand: 3, stands: [true, false, true], spendSlots: 2, augie: STAGE.detectiveX });
      const [up, low, other] = l.handCards as [Rect, Rect, Rect];
      expect(up.y - l.bottom.y, `${w}x${h}`).toBeGreaterThanOrEqual(10);
      // What serves the open step stands a little over what does not (the owner, 2026-12-23: a hand lies evenly), all of one
      // size and in their order.
      expect(low.y - up.y, `${w}x${h}`).toBe(14);
      expect([other.y, other.w, other.h], `${w}x${h}`).toEqual([up.y, low.w, low.h]);
      expect(up.x < low.x && low.x < other.x).toBe(true);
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
    return encounterLayout(f.frame, { heights, tallest, hand: 5, spendSlots: 2, augie: STAGE.detectiveX });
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
    // The case band is one tile tall now (audit 5.3 C2: its room goes to the picture), so the Peacoat stands nearer his
    // story's 1.5 than under the old band's title block and step cards (1.35 at 1440, 1.323 at 1280 by 720).
    expect(reached["1440x900"]).toBeGreaterThan(1.38);
    expect(reached["1280x720"]).toBeGreaterThan(1.3);
    expect(reached["1024x768"]).toBeGreaterThan(1.45);
  });

  it("keeps a fight with no big enemy at the ruling's sizes", () => {
    for (const [w, h] of SIZES) {
      const plain = fight(w, h, [1, 1, 1], 1);
      expect(plain.augie.height).toBeCloseTo(layoutAt(w, h, 3).l.augie.height, 6);
      expect(plain.heads).toEqual([null, null, null]);
    }
  });

  // Screen look 1, defect 11: a big head's chips stood beside it, so in a row Big Sal's chip stood between his Goon's
  // chip and him and read as the Goon's. They stand over the head now, in the band's strip, under the run bar; the
  // side it faces is kept (`beside`) for when the band's panel is over the head (the page measures that).
  it("lays no chips over a face or over another enemy's chips, and stands each row over its own enemy's head", () => {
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
          const head = l.heads[i];
          if (head === null && r.y < lane.y - 1e-9) problems.push(`${at}: chips ${i + 1} rise over the case band`);
          if (r.y < l.runBar.y + l.runBar.h + 4 - 1e-9) problems.push(`${at}: chips ${i + 1} rise over the run bar`);
          l.chips.forEach((o, j) => {
            if (j > i && overlaps(r, chipRect(l, o))) problems.push(`${at}: chips ${i + 1} and ${j + 1} overlap`);
          });
          fs.forEach((face, j) => {
            if (overlaps(r, face)) problems.push(`${at}: chips ${i + 1} cover enemy ${j + 1}'s face`);
          });
          // Over its own feet, standing on its head (clear of its breathing).
          if (c.align !== "centre" || c.over !== l.enemyFeet[i]!.x) problems.push(`${at}: chips ${i + 1} are not over their enemy`);
          if (head === null || head === undefined) {
            // In a crowd of six round the Peacoat at 1024 (a fight Act 1 never deals) the lane is shared out evenly and only order is kept.
            if ((c.x > c.over || c.x + c.w < c.over) && !(heights.length > 3 && w === 1024)) problems.push(`${at}: chips ${i + 1}'s stretch misses their enemy's feet`);
            if (Math.abs(c.foot - Math.max(lane.y + lane.h, l.augie.feet.y - l.enemyHeights[i]! * (1 + BREATH) - 4)) > 1e-6) problems.push(`${at}: chips ${i + 1} do not stand on their head`);
          } else {
            if (Math.abs(c.foot - (l.augie.feet.y - l.enemyHeights[i]! * (1 + BREATH) - 4)) > 1e-6) problems.push(`${at}: chips ${i + 1} do not stand over their big head`);
            const b = c.beside;
            if (b === undefined) problems.push(`${at}: enemy ${i + 1}'s chips have no place beside its head`);
            else if (!((b.align === "end" && b.x + b.w <= head.x + 1e-9) || (b.align === "start" && b.x >= head.x + head.w - 1e-9))) problems.push(`${at}: enemy ${i + 1}'s chips beside its head do not stand against it`);
          }
        });
        // A head is in the lane exactly when it rises over the lane's foot (at 1024 by 768 Big Sal now stands under it).
        heights.forEach((_, i) => {
          const top = l.augie.feet.y - l.enemyHeights[i]!;
          if ((top < lane.y + lane.h) !== (l.heads[i] !== null)) problems.push(`${at}: enemy ${i + 1}'s head box disagrees with where its head stands`);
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

  it("stands a sewer rat knee-high to the detective, as the finals' manifest sizes it, and without one (the task, 2026-12-04)", async () => {
    expect(enemyShare(noir.content, "sewer_rat")).toBeLessThanOrEqual(0.28);
    const rat = { height: 0.105, canvas: [439, 260], baseline: 256, anchor: 207, poses: ["idle", "attack", "hit"] };
    await initAssets(noir.content, async () => null, async () => ({ stage: { spritePxPerUnit: 1882 }, characters: { sewer_rat: rat }, people: {}, backgrounds: {} }));
    try {
      expect(enemyShare(noir.content, "sewer_rat")).toBeCloseTo(0.25, 6);
    } finally {
      await initAssets(noir.content, async () => null, async () => null);
    }
  });

  it("stands a rat's chips over the rat, under the lane", () => {
    for (const [w, h] of SIZES) {
      const l = fight(w, h, [0.4, 0.4, 0.4, 0.4, 0.4, 0.4], 0.4);
      for (const [i, c] of l.chips.entries()) {
        const top = l.augie.feet.y - l.enemyHeights[i]!;
        expect(c.foot, `${w}x${h}`).toBeCloseTo(l.augie.feet.y - l.enemyHeights[i]! * (1 + BREATH) - 4, 6);
        expect(c.foot).toBeLessThan(top - 4);
        expect(c.foot - CHIP_H * l.u, `${w}x${h}`).toBeGreaterThan(l.intentLane.y + l.intentLane.h);
      }
    }
  });

  it("stands Big Sal's chips over his head, and keeps the side he faces for when the band is over it", () => {
    // Where his head rises into the lane: at 1024 by 768 the one-tile band leaves him under it, his chips over his head.
    for (const [w, h] of SIZES.filter(([w]) => w !== 1024)) {
      const first = fight(w, h, [SAL, 1, 1], SAL);
      expect(first.chips[0]!.align).toBe("centre");
      expect(first.chips[0]!.over).toBe(first.enemyFeet[0]!.x);
      expect(first.chips[0]!.beside!.x + first.chips[0]!.beside!.w, `${w}x${h}`).toBeLessThanOrEqual(first.heads[0]!.x);
      expect(first.chips[0]!.beside!.align).toBe("end");
      const between = fight(w, h, [1, SAL, 1], SAL);
      expect(between.chips[1]!.beside!.x + between.chips[1]!.beside!.w, `${w}x${h}`).toBeLessThanOrEqual(between.heads[1]!.x);
      // The Goon on his left gives way: its stretch slides left, still over its own feet.
      const goon = between.chips[0]!;
      expect(goon.x).toBeLessThan(between.enemyFeet[0]!.x);
      expect(goon.x + goon.w).toBeGreaterThan(between.enemyFeet[0]!.x);
    }
    const low = fight(1024, 768, [SAL, 1, 1], SAL);
    expect(low.heads[0]).toBeNull();
    expect(low.chips[0]!.align).toBe("centre");
    expect(low.chips[0]!.foot).toBeCloseTo(low.augie.feet.y - low.enemyHeights[0]! * (1 + BREATH) - 4, 6);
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

  it("fits one to nine of any enemies so neighbours overlap by at most a fifth of the narrower", () => {
    const problems: string[] = [];
    const ids = Object.keys(IDLE_AT_1440);
    for (const [w, h] of SIZES)
      for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9])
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

// Regression (seen in the last case, 2026-12-24): with the kit and thirteen things in one row beside the tabs, the file of
// six steps was drawn at 0.7 of its size on a page of 1440 and at 0.4 on one of 1024, its circles too small to count.
it("the last case's file keeps its size beside whatever he keeps, which lies in two rows where one leaves it too little", () => {
  /** How wide the file of six steps is as it is made, at u = 1 (the Midnight Incline's, measured in the page). */
  const six = 715;
  for (const [w, h, least] of [[1024, 768, 0.65], [1280, 720, 0.9], [1366, 768, 0.9], [1440, 900, 0.9], [1536, 864, 0.9], [1728, 934, 0.9], [1920, 1080, 0.9]] as const)
    for (let kept = 0; kept <= 16; kept++) {
      const f = frameOf({ w, h });
      if (!f.ok) throw new Error("no frame");
      const l = encounterLayout(f.frame, { heights: [1, 1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.3, kept, kit: true });
      expect(l.band.w / (six * l.u), `${kept} things at ${w} by ${h}`).toBeGreaterThan(least);
      // Two rows and the gap between them stand centred 2 px under the tabs' middle (ui/his/style.ts `.fight-kept`): inside the window.
      if (l.kept!.rows === 2) expect(2 * l.kept!.side + 4).toBeLessThanOrEqual(l.runBar.h + 4);
    }
});
