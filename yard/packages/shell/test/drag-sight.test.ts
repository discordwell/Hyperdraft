// A drop target is the part of it in sight (2026-12-22, seen on Delve's trader on a phone): her shelf scrolls across under
// a column of the page, and a card let go in the column, beside the tile it was meant for, was traded for a card of hers
// the shelf hid there.

import { afterEach, expect, it, vi } from "vitest";
import { dropUnder, targetsOnPage } from "../src/ui/drag.ts";

afterEach(() => vi.unstubAllGlobals());

type Box = { readonly parentElement: Box | null; readonly overflow: string; readonly dataset: Record<string, string>; readonly getBoundingClientRect: () => { left: number; top: number; right: number; bottom: number } };
const box = (left: number, top: number, right: number, bottom: number, parentElement: Box | null = null, overflow = "visible", drop?: string): Box => ({ parentElement, overflow, dataset: drop === undefined ? {} : { drop }, getBoundingClientRect: () => ({ left, top, right, bottom }) });

it("takes no drop where the shelf it scrolls in hides it, and none at all once it is scrolled away", () => {
  const page = box(0, 0, 750, 340);
  const shelf = box(12, 48, 576, 334, page, "auto");
  const cards = [box(328, 85, 480, 298, shelf, "visible", "third"), box(486, 85, 638, 298, shelf, "visible", "fourth"), box(644, 85, 796, 298, shelf, "visible", "fifth")];
  vi.stubGlobal("document", { querySelectorAll: () => cards, querySelector: () => null });
  vi.stubGlobal("getComputedStyle", (el: Box) => ({ overflowX: el.overflow, overflowY: el.overflow }));
  const targets = targetsOnPage();
  expect(targets).toEqual([
    { name: "third", rect: { x: 328, y: 85, w: 152, h: 213 } },
    { name: "fourth", rect: { x: 486, y: 85, w: 90, h: 213 } },
  ]);
  expect(dropUnder(targets, 560, 200, 4)).toBe("fourth");
  expect(dropUnder(targets, 600, 200, 4)).toBeNull();
  expect(dropUnder(targets, 660, 200, 4)).toBeNull();
});
