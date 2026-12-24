// A coach's note stands beside its thing and over none of the screen's own words (run/hub/note-place.ts). The boxes
// are the tidy look's (2026-12-06) in design pixels: at 1024 by 768 "The map is the way out." stood above the wall map
// on the office's caption, and with the passage's page drawn over the map's foot at 1440 it hung on the page's edge.

import { describe, expect, it } from "vitest";
import type { Box } from "../../src/run/hub/note-place.ts";
import { NoteSizes, coveredShare, faceOf, placeNote, tiltOf } from "../../src/run/hub/note-place.ts";

const cross = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const note = { w: 200, h: 30 };

describe("a coach's note", () => {
  it("stands off the office's caption at 1024 by 768, below the map instead of above it", () => {
    const bounds = { x: 12, y: 12, w: 1000, h: 744 };
    const map = { x: 205, y: 130, w: 387, h: 262 };
    const keep = [
      { x: 0, y: 0, w: 1024, h: 36 },
      { x: 25, y: 48, w: 560, h: 32 },
      { x: 637, y: 325, w: 64, h: 18 },
    ];
    const at = placeNote(map, note, keep, bounds)!;
    for (const k of [...keep, map]) expect(cross(at.note, k)).toBe(false);
    expect(at.note.y).toBeGreaterThan(map.y + map.h);
    // The arrow runs from the note up to the map's foot, and ends on it.
    expect(at.to.y).toBeLessThan(map.y + map.h);
    expect(at.to.y).toBeGreaterThan(map.y + map.h - 10);
    expect(at.from.y).toBeGreaterThan(at.to.y);
  });

  it("keeps off a page drawn over its thing's foot at 1440 by 900, and waits while a page covers most of it", () => {
    const bounds = { x: 12, y: 12, w: 1416, h: 876 };
    const map = { x: 290, y: 55, w: 540, h: 385 };
    const page = { x: 410, y: 325, w: 620, h: 170 };
    const keep = [{ x: 0, y: 0, w: 1440, h: 36 }, { x: 25, y: 48, w: 560, h: 32 }, page];
    const at = placeNote(map, note, keep, bounds)!;
    for (const k of [...keep, map]) expect(cross(at.note, k)).toBe(false);
    expect(coveredShare(map, [page])).toBeLessThan(0.5);
    expect(coveredShare(map, [{ x: 200, y: 40, w: 700, h: 400 }])).toBeGreaterThan(0.5);
  });

  it("over the least of the screen when nothing is clear, and always inside the window", () => {
    const bounds = { x: 12, y: 12, w: 1000, h: 744 };
    const thing = { x: 800, y: 680, w: 200, h: 70 };
    const keep = [{ x: 0, y: 560, w: 1024, h: 208 }];
    const at = placeNote(thing, note, keep, bounds)!;
    expect(at.note.x).toBeGreaterThanOrEqual(12);
    expect(at.note.x + at.note.w).toBeLessThanOrEqual(1012);
    expect(at.note.y + at.note.h).toBeLessThanOrEqual(756);
    expect(at.note.y + at.note.h).toBeLessThanOrEqual(560);
  });

  // Regressions (2026-12-24, a first player's first half hour): on the desk "Press it and it goes first." lay on the very
  // step it is about, though half the page was free; on a phone the line to the first step ran through the symbols of the
  // second, and a strip lay over a pin.
  it("lies on nothing a hand goes to, its own thing above all, and its line ends inside that thing and runs through no other", () => {
    const tiles = (k: number) => [{ x: 18 * k, y: 18 * k, w: 138 * k, h: 70 * k }, { x: 176 * k, y: 18 * k, w: 142 * k, h: 80 * k }, { x: 344 * k, y: 16 * k, w: 58 * k, h: 74 * k }];
    const pages = [
      { bounds: { x: 12, y: 12, w: 1704, h: 910 }, size: { w: 585, h: 50 }, things: tiles(1), keep: [{ x: 10, y: 0, w: 400, h: 106 }, { x: 20, y: 106, w: 406, h: 108 }, { x: 1370, y: 0, w: 340, h: 62 }] },
      { bounds: { x: 12, y: 12, w: 820, h: 366 }, size: { w: 288, h: 42 }, things: [{ x: 17, y: 17, w: 96, h: 54 }, { x: 132, y: 17, w: 111, h: 54 }, { x: 272, y: 13, w: 61, h: 53 }], keep: [{ x: 6, y: 0, w: 396, h: 82 }, { x: 6, y: 88, w: 111, h: 41 }, { x: 646, y: 0, w: 198, h: 46 }] },
    ];
    for (const { bounds, size, things, keep } of pages) for (const [i, thing] of things.entries()) {
      const others = things.filter((_, k) => k !== i);
      const at = placeNote(thing, size, keep, bounds, others)!;
      expect(at, `${bounds.w}: ${i}`).not.toBeNull();
      for (const k of things) expect(cross(at.note, k), `${bounds.w}: ${i}`).toBe(false);
      expect(at.to.x > thing.x && at.to.x < thing.x + thing.w && at.to.y > thing.y && at.to.y < thing.y + thing.h, `${bounds.w}: ${i}`).toBe(true);
      for (const k of others) for (let t = 0; t <= 1; t += 0.02) expect(cross({ x: at.from.x + (at.to.x - at.from.x) * t, y: at.from.y + (at.to.y - at.from.y) * t, w: 0.01, h: 0.01 }, k), `${bounds.w}: ${i}`).toBe(false);
    }
  });

  // Regression (2026-12-24): in the car the line to the odd step was weighed from the strip's straight box and drawn from
  // its turned paper, and so ran along the foot of the fists' tile beside it, over the rule's slip.
  it("weighs its line as it is drawn, from the edge of the turned paper", () => {
    const odd = { x: 178, y: 17, w: 194, h: 80 };
    const others = [{ x: 17, y: 17, w: 143, h: 70 }, { x: 396, y: 17, w: 58, h: 72 }, { x: 17, y: 103, w: 432, h: 112 }];
    for (const w of [300, 421, 585]) {
      const at = placeNote(odd, { w, h: 46 + tiltOf(w), tilt: tiltOf(w) }, [], { x: 12, y: 12, w: 1704, h: 910 }, others)!;
      expect(at.from.y, `${w}`).toBeGreaterThan(at.note.y + tiltOf(w) / 2);
      for (const k of others) for (let t = 0; t <= 1; t += 0.01) expect(cross({ x: at.from.x + (at.to.x - at.from.x) * t, y: at.from.y + (at.to.y - at.from.y) * t, w: 0.01, h: 0.01 }, k), `${w}`).toBe(false);
    }
  });

  // On a phone held sideways "Fill the steps to close the case." lay over the name of a card the player had raised (2026-12-22).
  it("never lies on a raised card or on a face: it takes another place, or waits where there is none", () => {
    const bounds = { x: 12, y: 12, w: 820, h: 366 };
    const step = { x: 20, y: 40, w: 90, h: 60 };
    const raised = { x: 14, y: 110, w: 200, h: 250 };
    const at = placeNote(step, note, [], bounds, [raised])!;
    expect(cross(at.note, raised)).toBe(false);
    expect(placeNote(step, note, [], bounds, [{ x: 0, y: 0, w: 844, h: 390 }])).toBeNull();
    // A face is the top of a figure's box, so a note may stand on his coat.
    const landlady = faceOf({ x: 300, y: 100, w: 80, h: 200 });
    expect(landlady).toEqual({ x: 306, y: 100, w: 68, h: 48 });
  });

  // In the first fight at 1728 by 934 the note's arrow ran up through the landlady's face and through what she says (2026-12-22).
  it("draws its arrow through nobody's face and through no line of speech", () => {
    const bounds = { x: 12, y: 12, w: 1704, h: 910 };
    const step = { x: 32, y: 68, w: 108, h: 74 };
    const says = { x: 14, y: 168, w: 342, h: 64 };
    const face = faceOf({ x: 17, y: 236, w: 106, h: 315 });
    const at = placeNote(step, { w: 300, h: 30 }, [says, { x: 160, y: 68, w: 130, h: 74 }], bounds, [face])!;
    for (const k of [says, face]) {
      expect(cross(at.note, k)).toBe(false);
      for (let t = 0; t <= 1; t += 0.02) expect(cross({ x: at.from.x + (at.to.x - at.from.x) * t, y: at.from.y + (at.to.y - at.from.y) * t, w: 0.01, h: 0.01 }, k)).toBe(false);
    }
  });

  // Regression (2026-12-24, the map on a phone, on film): the line to the first pin was drawn along the shop's frame, 4 px
  // off it, and read as a line to the shop.
  it("draws its line along nothing beside its thing: there is room between them, or it stands elsewhere", () => {
    const pin = { x: 136, y: 90, w: 112, h: 78 };
    const shop = { x: 200, y: 173, w: 84, h: 44 };
    const keep = [shop, { x: 12, y: 0, w: 110, h: 118 }, { x: 240, y: 52, w: 72, h: 38 }, { x: 260, y: 96, w: 300, h: 70 }, { x: 0, y: 0, w: 844, h: 56 }];
    const at = placeNote(pin, { w: 232, h: 54 }, keep, { x: 12, y: 12, w: 820, h: 366 })!;
    expect(cross(at.note, shop)).toBe(false);
    const [top, foot] = [Math.min(at.from.y, at.to.y), Math.max(at.from.y, at.to.y)];
    const beside = top < shop.y + shop.h && foot > shop.y;
    if (beside) for (const x of [at.from.x, at.to.x]) expect(x < shop.x - 5 || x > shop.x + shop.w + 5, JSON.stringify(at)).toBe(true);
  });

  // Regression (2026-12-24, on film at 844 by 390 and at 1024): a pin and the wider tag under it were one box to the line, which
  // ended in its corner, on the roofs beside the pin.
  it("ends its line on the pin or on its tag, never in the empty corner between them", () => {
    const pin = { x: 296, y: 237, w: 46, h: 46 }, tag = { x: 269, y: 285, w: 99, h: 30 };
    const thing = { x: 269, y: 237, w: 99, h: 78 };
    const inside = (p: { x: number; y: number }, b: Box) => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h;
    // Whatever else is on the map drives the note to each side of it in turn.
    const whole = { x: 12, y: 12, w: 820, h: 366 };
    const sides = [whole, { ...whole, x: 349, w: 483 }, { ...whole, w: 256 }, { ...whole, y: 320, h: 58 }, { ...whole, x: 349, w: 483, h: 200 }, { ...whole, w: 270, h: 200 }];
    for (const [i, bounds] of sides.entries()) {
      const { to } = placeNote(thing, { w: 232, h: 54 }, [], bounds, [], [pin, tag])!;
      expect(inside(to, pin) || inside(to, tag), `${i}: ${JSON.stringify(to)}`).toBe(true);
    }
  });

  // Regression (2026-12-24, an act played by a finger): a long note with no room gave way to a short one, was then taken to be as small
  // as that one, had room again, was drawn and had none, without end, and React took the whole page down.
  it("keeps the size it was drawn at when another note stands there, so a note without room stays away", () => {
    const bounds = { x: 0, y: 0, w: 300, h: 100 }, thing = { x: 0, y: 70, w: 300, h: 30 };
    const sizes = new NoteSizes();
    const drawnAs: Readonly<Record<string, { w: number; h: number }>> = { "the long one": { w: 232, h: 80 }, "short": { w: 60, h: 30 } };
    /** What stands on the page after each pass, the long note asked for first. */
    let stands: string | null = null;
    const pass = () => {
      if (stands !== null) sizes.drawn(stands, 844, drawnAs[stands]!);
      stands = Object.keys(drawnAs).find((line) => placeNote(thing, sizes.of(line, 844) ?? { w: 100, h: 30 }, [], bounds) !== null) ?? null;
      return stands;
    };
    expect([pass(), pass(), pass(), pass(), pass()]).toEqual(["the long one", "short", "short", "short", "short"]);
  });
});
