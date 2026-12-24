import { expect, it } from "vitest";
import { SETTLES, drops, gashAt, lasts } from "../client/fight/gash.ts";

it("a blow of 3 cracks her open slowly and draws a few drops; one of 23 tears her open at once, farther than it stays, and draws many (asked for so, 2026-12-24)", () => {
  const share = (n: number, t: number): number => gashAt(t, 0, 0.8, n) / 0.8;
  expect([share(3, 0), share(23, 0)]).toEqual([0, 0]); expect(share(3, 0.05)).toBeLessThan(0.65); expect(share(23, 0.07)).toBeGreaterThan(1.2);
  expect(Math.max(...Array.from({ length: 60 }, (_, i) => share(3, i / 100)))).toBeLessThan(1.03); expect([share(3, SETTLES), share(23, SETTLES)]).toEqual([1, 1]);
  expect(drops(3)).toBeLessThan(6); expect(drops(23)).toBeGreaterThan(40); expect(lasts(23)).toBeGreaterThan(1.8 * lasts(3));
});
it("a wound that is struck again opens from where it stood", () => { expect(gashAt(0, 0.6, 0.9, 11)).toBe(0.6); expect(gashAt(0.02, 0.6, 0.9, 11)).toBeGreaterThan(0.6); });
