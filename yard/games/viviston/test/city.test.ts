// Which lights of Viviston are lit, and which are black: the rules know how many, the picture of the city which ones.

import { expect, test } from "vitest";
import { WHOLE } from "../rules/siege.ts";
import { staysOf } from "../look/city/order.ts";
import { WINDOWS } from "../look/city/windows.ts";
import { lightAt } from "../look/city/burns.ts";

/** Those that are lit with so many lit, or black with so many black. */
const those = (n: number): number[] => staysOf(WHOLE).flatMap((longer, light) => (longer < n ? [light] : []));
const at = (q: number): readonly number[] => WINDOWS.far[q]!;

// Asked for so by the owner, 2026-12-26: "they go out top to bottom, left to right, and they fill with black right to left, bottom to top".
test("the lights go out from the top to the bottom and from left to right, and turn black the other way round: n left are n lit, and the last that went out is the first that turns black", () => {
  for (let n = 1; n <= WHOLE; n++) { expect(those(n)).toHaveLength(n); expect(those(n)).toEqual(expect.arrayContaining(those(n - 1))); }
  const last = those(1)[0]!, left = those(WHOLE).filter((q) => !those(WHOLE - 1).includes(q))[0]!;
  expect([at(left)[1]! < at(last)[1]!, Math.min(...those(10).map((q) => at(q)[1]!)) > Math.max(...those(WHOLE).filter((q) => !those(30).includes(q)).map((q) => at(q)[1]!))]).toEqual([true, true]);
});

// Each day in the black stopped the page of the chart: it asked where the light under none lies (found in the page, 2026-12-26).
test("with every light that goes, down to the last that turns black, it is one of the forty that is struck, and the one that changes", () => {
  const stays = staysOf(40), is = (longer: number, n: number): string => (longer < n ? "lit" : longer < -n ? "black" : "dark");
  for (let n = 40; n > -40; n--) expect([n, stays.filter((s) => is(s, n) !== is(s, n - 1))]).toEqual([n, [lightAt(n - 1)]]);
});
