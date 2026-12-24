import { expect, test } from "vitest";
import type { Sound } from "../client/sound/sounds.ts";
import { SAID } from "../client/sound/sounds.ts";
import { steady, varied } from "../client/sound/varied.ts";

test("nothing is heard twice alike in a row: another speed each time, or another take", () => {
  const twice = (Object.keys(SAID) as Sound[]).filter((id) => {
    if (steady(id)) return SAID[id].variants === 1;
    // Asked for a little faster each time, as a missile's pulse is.
    const asked = (i: number): number => 0.9 + 0.001 * i, speeds = Array.from({ length: 200 }, (_, i) => varied(id, asked(i), i * 1000, i * 1000));
    return speeds.some((rate, i) => Math.abs(rate / asked(i) - 1) > 0.0501 || (i > 0 && Math.abs(rate / speeds[i - 1]! - 1) < 0.02));
  });
  // The last ship is met once in a run, and she dies once.
  expect(twice).toEqual(["drifts", "absolute", "sentence.slides", "sentence.breaks"]);
});
test("two that are said in one moment are one sound, and one that comes before another already planned is not", () => {
  const first = varied("through", 1, 0, 1e6);
  expect(varied("through", 1, 0, 1e6 + 20)).toBe(first);
  expect(varied("through", 1, 0, 1e6 - 500)).not.toBe(first);
});
test("the doors of her back are never faster or slower than they are seen to fall", () => {
  for (const id of ["doors.shut", "doors.lock", "doors.open"] as const) expect([0, 1, 2].map((i) => varied(id, 1, 0, 2e6 + i * 1000)), id).toEqual([1, 1, 1]);
});
