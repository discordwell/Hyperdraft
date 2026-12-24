// The offered cards beside the open map (ui/Offered.tsx): how they stand by how many they are and how much room there is.
// That they are the page's own, that none of them can be taken and that the map does not cover them is seen on a drawn page:
// gfx/input/corner.spec.ts.

import { describe, expect, it } from "vitest";
import { offeredLay } from "../src/ui/Offered.tsx";

const tall = (lay: ReturnType<typeof offeredLay>): number => 2 * lay.pad + lay.rows * lay.card.h + (lay.rows - 1) * lay.gap;

describe.each([["a desk", false, 700, 84], ["a phone", true, 280, 48]] as const)("on %s", (_, phone, high, least) => {
  it("stands them all in the room, none too low to read its name and cost", () => {
    for (let n = 1; n <= 12; n++) {
      const lay = offeredLay(n, high, phone);
      expect(tall(lay), `${n}`).toBeLessThanOrEqual(high);
      expect(lay.card.h, `${n}`).toBeGreaterThanOrEqual(least);
      expect(lay.rows * Math.round((lay.w - 2 * lay.pad + lay.gap) / (lay.card.w + lay.gap)), `${n}`).toBeGreaterThanOrEqual(n);
    }
  });
  it("stands three to five in one column, of one width", () => {
    const widths = [3, 4, 5].map((n) => offeredLay(n, high, phone)).map((lay) => (expect(lay.w).toBe(lay.card.w + 2 * lay.pad), lay.w));
    expect(new Set(widths).size).toBe(1);
  });
  it("draws none taller than a card is", () => {
    const { card } = offeredLay(1, high, phone);
    expect(card.h).toBeLessThanOrEqual(1.5 * card.w);
  });
});

it("ends in a room with no height for one", () => {
  expect(offeredLay(3, 10, true).rows).toBe(1);
});
