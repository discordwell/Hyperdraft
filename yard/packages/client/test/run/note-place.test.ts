// A coach's note stands beside its thing and over none of the screen's own words (run/hub/note-place.ts). The boxes
// are the tidy look's (2026-12-06) in design pixels: at 1024 by 768 "The map is the way out." stood above the wall map
// on the office's caption, and with the passage's page drawn over the map's foot at 1440 it hung on the page's edge.

import { describe, expect, it } from "vitest";
import type { Box } from "../../src/run/hub/note-place.ts";
import { coveredShare, placeNote } from "../../src/run/hub/note-place.ts";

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
    const at = placeNote(map, note, keep, bounds);
    for (const k of [...keep, map]) expect(cross(at.note, k)).toBe(false);
    expect(at.note.y).toBeGreaterThan(map.y + map.h);
    // The arrow runs from the note up to the map's foot.
    expect(at.to.y).toBeGreaterThan(map.y + map.h);
    expect(at.from.y).toBeGreaterThan(at.to.y);
  });

  it("keeps off a page drawn over its thing's foot at 1440 by 900, and waits while a page covers most of it", () => {
    const bounds = { x: 12, y: 12, w: 1416, h: 876 };
    const map = { x: 290, y: 55, w: 540, h: 385 };
    const page = { x: 410, y: 325, w: 620, h: 170 };
    const keep = [{ x: 0, y: 0, w: 1440, h: 36 }, { x: 25, y: 48, w: 560, h: 32 }, page];
    const at = placeNote(map, note, keep, bounds);
    for (const k of [...keep, map]) expect(cross(at.note, k)).toBe(false);
    expect(coveredShare(map, [page])).toBeLessThan(0.5);
    expect(coveredShare(map, [{ x: 200, y: 40, w: 700, h: 400 }])).toBeGreaterThan(0.5);
  });

  it("over the least of the screen when nothing is clear, and always inside the window", () => {
    const bounds = { x: 12, y: 12, w: 1000, h: 744 };
    const thing = { x: 800, y: 680, w: 200, h: 70 };
    const keep = [{ x: 0, y: 560, w: 1024, h: 208 }];
    const at = placeNote(thing, note, keep, bounds);
    expect(at.note.x).toBeGreaterThanOrEqual(12);
    expect(at.note.x + at.note.w).toBeLessThanOrEqual(1012);
    expect(at.note.y + at.note.h).toBeLessThanOrEqual(756);
    expect(at.note.y + at.note.h).toBeLessThanOrEqual(560);
  });
});
