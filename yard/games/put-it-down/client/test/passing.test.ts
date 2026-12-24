// A number that is gone by the time the next one lands takes no room from it.

import { expect, test } from "vitest";
import { keepsPlace, staysFor } from "../moving.ts";

type Run = { readonly end: number; readonly now: number; readonly rate?: number };
const fell = (...runs: readonly Run[]): HTMLElement => ({ getAnimations: () => runs.map(({ end, now, rate = 1 }) => ({ effect: { getComputedTiming: () => ({ endTime: end }) }, currentTime: now, playbackRate: rate })) }) as unknown as HTMLElement;

test("a number stays for what is left of the longest of what moves it", () => {
  // The next one's stood on his face to be clear of a "-40" that went as it came (12-24).
  expect(staysFor(fell({ end: 900, now: 700 }))).toBe(200);
  expect(staysFor(fell({ end: 401, now: 100 }, { end: 1300, now: 100 }))).toBe(1200);
  expect(staysFor(fell({ end: 900, now: 700, rate: 2 }))).toBe(100);
  expect([staysFor(fell({ end: 900, now: 900 })), staysFor(fell())]).toEqual([0, 0]);
});

test("a number that fades as the next ones land gives them its place", () => {
  // The two that came stood over the piano, and both they were of at the door (12-24).
  expect(keepsPlace(fell({ end: 900, now: 300 }), 450)).toBe(false);
  expect(keepsPlace(fell({ end: 900, now: 300 }), 100)).toBe(true);
  expect(keepsPlace(fell({ end: 900, now: 0 }), Infinity)).toBe(false);
});
