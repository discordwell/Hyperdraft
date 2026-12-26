// The offered cards beside the open map (ui/Offered.tsx): how they stand by how many they are and how much room there is.
// That they are the page's own, that none of them can be taken and that the map does not cover them is seen on a drawn page:
// gfx/input/corner.spec.ts.

import { afterEach, describe, expect, it, vi } from "vitest";
import { covers } from "../src/ui/Offered.tsx";

describe("whether a drawer lies over a card on offer", () => {
  afterEach(() => vi.unstubAllGlobals());
  const at = (x: number, w: number) => ({ getBoundingClientRect: () => ({ left: x, right: x + w, top: 0, bottom: w, width: w, height: w }) });
  const under = (card: object) => {
    vi.stubGlobal("document", { querySelector: () => at(500, 300), querySelectorAll: () => [card] });
    return covers("a drawer");
  };
  // Regression (2026-12-24): a card a page draws itself is named by a mark with no size, so the map seemed to cover none of them.
  it("asks it of the thing drawn for a card, where a page draws one itself", () => {
    const mark = { ...at(0, 0), hasAttribute: (name: string) => name === "data-card-small" };
    expect([450, 380].map((x) => under({ ...mark, parentElement: at(x, 100) }))).toEqual([true, false]);
  });
});
