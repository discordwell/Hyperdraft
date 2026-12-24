// How fast the line is, by what the page's files took (art/line.ts).

import { expect, it } from "vitest";
import { rateOf, slowLine } from "../src/art/line.ts";

const came = (kb: number, from: number, to: number) => ({ transferSize: kb * 1000, responseStart: from, responseEnd: to });

it("counts the time in which anything was coming once, however many came side by side", () => {
  expect(rateOf([came(300, 0, 6000), came(150, 2000, 6000), came(150, 9000, 11_000)])).toBeCloseTo(75);
});

it("says nothing of a page whose files were in the browser's own store, or of the few small ones it asked for", () => {
  const files = [came(0, 0, 1), came(0, 1, 2), came(5, 0, 900), came(60, 0, 900)];
  expect(rateOf(files)).toBeNull();
  expect(slowLine(files)).toBe(false);
});

it.each([[75, true], [250, true], [2000, false]])("%s KB a second", (rate, slow) => {
  expect(slowLine([came(600, 100, 100 + 600_000 / rate)])).toBe(slow);
});
