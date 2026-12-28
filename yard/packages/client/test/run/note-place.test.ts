// A coach's note stands beside its thing and over none of the screen's own words (run/hub/note-place.ts). The boxes
// are the tidy look's (2026-12-06) in design pixels: at 1024 by 768 "The map is the way out." stood above the wall map
// on the office's caption, and with the passage's page drawn over the map's foot at 1440 it hung on the page's edge.

import { describe, expect, it } from "vitest";
import type { Box } from "../../src/run/hub/note-place.ts";
import { NoteSizes, placeNote } from "../../src/run/hub/note-place.ts";

const cross = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("a coach's note", () => {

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
