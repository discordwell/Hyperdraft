// A number that is gone by the time the next one lands takes no room from it.

import { expect, test } from "vitest";
import { staysFor } from "../moving.ts";

type Run = { readonly end: number; readonly now: number; readonly rate?: number };
const fell = (...runs: readonly Run[]): HTMLElement => ({ getAnimations: () => runs.map(({ end, now, rate = 1 }) => ({ effect: { getComputedTiming: () => ({ endTime: end }) }, currentTime: now, playbackRate: rate })) }) as unknown as HTMLElement;

test("a number stays for what is left of the longest of what moves it", () => {
  // The next one's stood on his face to be clear of a "-40" that went as it came (12-24).
  expect(staysFor(fell({ end: 900, now: 700 }))).toBe(200);
  expect(staysFor(fell({ end: 401, now: 100 }, { end: 1300, now: 100 }))).toBe(1200);
  expect(staysFor(fell({ end: 900, now: 700, rate: 2 }))).toBe(100);
  expect([staysFor(fell({ end: 900, now: 900 })), staysFor(fell())]).toEqual([0, 0]);
});
