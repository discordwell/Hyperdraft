// The page held still under a menu laid over the whole of it (app/held.ts).

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { holdPage, lived } from "../src/app/held.ts";
import { BrowserClock, ManualClock } from "../src/stage/clock.ts";

const menu = {} as Element;
const moves = () => {
  const a = { playState: "running", pause: () => void (a.playState = "paused"), play: () => void (a.playState = "running") };
  return a;
};

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it("holds the clock, what moves by itself and a loop's own time, and lets each go on from where it stood", () => {
  const clock = new BrowserClock(), [dust, gone] = [moves(), moves()];
  const [at, own] = [clock.now(), lived(performance.now())];
  expect(own, "a page nobody holds has the browser's time").toBe(performance.now());
  const go = holdPage(clock, menu, () => [dust, gone] as unknown as Animation[]);
  vi.advanceTimersByTime(5000);
  expect([clock.now() - at, lived(performance.now()) - own, dust.playState]).toEqual([0, 0, "paused"]);
  gone.playState = "idle";
  go();
  go();
  vi.advanceTimersByTime(40);
  expect([clock.now() - at, lived(performance.now()) - own]).toEqual([40, 40]);
  expect([dust.playState, gone.playState]).toEqual(["running", "idle"]);
});

it("stays held until the last of two lets go", () => {
  const clock = new BrowserClock(), own = lived(performance.now());
  const [one, two] = [holdPage(clock, menu, () => []), holdPage(clock, menu, () => [])];
  vi.advanceTimersByTime(300);
  one();
  vi.advanceTimersByTime(300);
  expect(lived(performance.now())).toBe(own);
  two();
  vi.advanceTimersByTime(10);
  expect(lived(performance.now()) - own).toBe(10);
});

it("leaves a page alone whose clock a test holds", () => {
  const dust = moves();
  holdPage(new ManualClock(), menu, () => [dust] as unknown as Animation[])();
  expect(dust.playState).toBe("running");
});
