// The first fight's showing (encounter/Demo.tsx): its pale card stops under the step it fills, over none of the tiles.
// Regression (2026-12-22): it stopped on the tile, so the symbol it matched was hidden, and on a phone, where a card is a
// wide tab, it hid the next tile too and ran off the screen's edge.

import { describe, expect, it } from "vitest";
import type { Box } from "../../src/encounter/showing.tsx";
import { underTile } from "../../src/encounter/Demo.tsx";

const cross = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const row = (x: number, y: number, w: number, h: number, step: number, n: number): Box[] => Array.from({ length: n }, (_, i) => ({ x: x + i * step, y, w, h }));

describe("the first fight's pale card", () => {
  const screens = [
    { name: "a phone's tab", card: { x: 370, y: 340, w: 92, h: 47 }, tiles: row(10, 12, 58, 56, 78, 4), w: 844 },
    { name: "a desk's card", card: { x: 400, y: 660, w: 150, h: 210 }, tiles: row(20, 60, 76, 72, 104, 5), w: 1440 },
    { name: "a desk's card over two rows of tiles", card: { x: 400, y: 660, w: 150, h: 210 }, tiles: [...row(20, 60, 76, 40, 104, 3), ...row(20, 104, 76, 40, 104, 3)], w: 1440 },
  ];
  for (const s of screens) {
    it(`leaves every step's tile in sight and stays on the screen: ${s.name}`, () => {
      for (const tile of s.tiles) {
        const at = underTile(s.card, tile, s.tiles);
        expect(s.tiles.filter((t) => cross(at, t))).toEqual([]);
        expect(at.x).toBeGreaterThanOrEqual(0);
        expect(at.x + at.w).toBeLessThanOrEqual(s.w);
      }
    });
  }
});
