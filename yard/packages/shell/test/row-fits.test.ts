// The letters of a row of buttons (ui/row-fits.ts): the largest size at which the row stands in its width, on one line; and
// where none does, the smallest, on two lines.

import { describe, expect, it } from "vitest";
import { fitRow } from "../src/ui/row-fits.ts";

/** A row of 60 letters, each half as wide as its size, in a page `w` wide. */
function row(w: number) {
  const said: Record<string, string> = {};
  return { said, clientWidth: w, get scrollWidth() { return Math.max(w, (60 * parseFloat(/([\d.]+)px/.exec(said["--row-px"]!)![1]!)) / 2); }, style: { setProperty: (k: string, v: string | null) => void (said[k] = v ?? "") } };
}

describe("a row of buttons", () => {
  it.each([[700, 20, "nowrap"], [600, 20, "nowrap"], [560, 18, "nowrap"], [430, 14, "nowrap"], [300, 14, "normal"]] as const)("%i px wide has letters of %i px, %s", (w, px, wrap) => {
    const it = row(w);
    fitRow(it, [20, 18, 16, 14]);
    expect([/(\d+)px/.exec(it.said["--row-px"]!)![1], it.said["--row-wrap"]]).toEqual([String(px), wrap]);
  });
});
