import { expect, test, vi } from "vitest";
import { fresh, letGo } from "../client/local.ts";
import { OFF, astray } from "../client/mouse.ts";


// 2026-12-23: once a stop had been pointed at its card stayed until the page was loaded again, and "New run" with it stayed away.
test("the card of a stop goes when the mouse has left the stop and the card, and not while it is on its way from one to the other", () => {
  vi.useFakeTimers();
  try {
    let gone = 0; const at = astray(() => { gone++; });
    at(null); vi.advanceTimersByTime(60_000); expect(gone, "on the stop").toBe(0);
    for (let gap = 400; gap > 0; gap -= 20) { at(gap); vi.advanceTimersByTime(OFF.ms * 0.8); }
    expect(gone, "slowly on the way to the card").toBe(0);
    at(null); vi.advanceTimersByTime(60_000); expect(gone, "on the card").toBe(0);
    for (const gap of [30, 80, 140, 141, 139]) { at(gap); vi.advanceTimersByTime(OFF.ms * 0.2); }
    vi.advanceTimersByTime(1); expect(gone, "away from both").toBe(1);
    at(200); vi.advanceTimersByTime(OFF.ms / 2); at(null); vi.advanceTimersByTime(60_000); expect(gone, "back on the stop in time").toBe(1);
  } finally { vi.useRealTimers(); }
  expect(letGo({ ...fresh, stop: "s3" })).toEqual(fresh);
});

