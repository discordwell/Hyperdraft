// The offered cards beside the open map (ui/Offered.tsx): how they stand by how many they are and how much room there is.
// That they are the page's own, that none of them can be taken and that the map does not cover them is seen on a drawn page:
// gfx/input/corner.spec.ts.

import { afterEach, describe, expect, it, vi } from "vitest";
import { covers, offeredLay } from "../src/ui/Offered.tsx";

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

describe("whether a drawer lies over a card on offer", () => {
  afterEach(() => vi.unstubAllGlobals());
  const at = (x: number, w: number) => ({ getBoundingClientRect: () => ({ left: x, right: x + w, top: 0, bottom: w, width: w, height: w }) });
  const under = (card: object) => {
    vi.stubGlobal("document", { querySelector: () => at(500, 300), querySelectorAll: () => [card] });
    return covers("a drawer");
  };
  it("asks it of the card's own place", () => {
    const own = { hasAttribute: () => false };
    expect([450, 380].map((x) => under({ ...at(x, 100), ...own }))).toEqual([true, false]);
  });
  // Regression (2026-12-24): a card a page draws itself is named by a mark with no size, so the map seemed to cover none of them.
  it("asks it of the thing drawn for a card, where a page draws one itself", () => {
    const mark = { ...at(0, 0), hasAttribute: (name: string) => name === "data-card-small" };
    expect([450, 380].map((x) => under({ ...mark, parentElement: at(x, 100) }))).toEqual([true, false]);
  });
});
