// Which lights of Viviston are lit, and which are black: the rules know how many, the picture of the city which ones.

import { expect, test } from "vitest";
import { WHOLE } from "../rules/siege.ts";
import { staysOf } from "../look/city/order.ts";
import { WINDOWS } from "../look/city/windows.ts";

/** Those that are lit with so many lit, or black with so many black. */
const those = (n: number): number[] => staysOf(WHOLE).flatMap((longer, light) => (longer < n ? [light] : []));
const at = (q: number): readonly number[] => WINDOWS.far[q]!;

// Asked for so by the owner, 2026-12-26: "they go out top to bottom, left to right, and they fill with black right to left, bottom to top".
test("the lights go out from the top to the bottom and from left to right, and turn black the other way round: n left are n lit, and the last that went out is the first that turns black", () => {
  for (let n = 1; n <= WHOLE; n++) { expect(those(n)).toHaveLength(n); expect(those(n)).toEqual(expect.arrayContaining(those(n - 1))); }
  const last = those(1)[0]!, left = those(WHOLE).filter((q) => !those(WHOLE - 1).includes(q))[0]!;
  expect([at(left)[1]! < at(last)[1]!, Math.min(...those(10).map((q) => at(q)[1]!)) > Math.max(...those(WHOLE).filter((q) => !those(30).includes(q)).map((q) => at(q)[1]!))]).toEqual([true, true]);
});
