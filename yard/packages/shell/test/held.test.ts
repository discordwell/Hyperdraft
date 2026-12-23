// The page held still under a menu laid over the whole of it (app/held.ts).

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { holdPage, lived, movingUnder } from "../src/app/held.ts";
import { routeKey } from "../src/app/keys.ts";
import { BrowserClock, ManualClock } from "../src/stage/clock.ts";
import { testStore } from "./helpers.ts";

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

it("gives a press and Space to the menu while a foe's replay stands under it, and the replay plays on after", () => {
  const { store } = testStore({ speed: "normal" }), space = { key: " ", repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: vi.fn() };
  store.newRun("regular", { seed: 1, mode: "fixture" });
  store.press("end");
  expect(store.interceptsInput()).toBe(true);
  const go = holdPage(new BrowserClock(), menu, () => []);
  expect([store.interceptsInput(), routeKey(store, space), store.getSnapshot().shell.busy]).toEqual([false, false, true]);
  expect(space.preventDefault).not.toHaveBeenCalled();
  go();
  expect([store.interceptsInput(), routeKey(store, space)]).toEqual([true, true]);
});

it("lets a page's turn end under the menu, whose picture would lie over it and take its presses", () => {
  const [html, sign] = [{}, {}], a = (target: object, pseudoElement: string | null = null) => ({ playState: "running", effect: { target, pseudoElement } });
  const [turn, dust, own] = [a(html, "::view-transition-old(root)"), a(html, "::before"), a(sign)];
  vi.stubGlobal("document", { getAnimations: () => [turn, dust, own] });
  try {
    expect(movingUnder({ contains: (x: unknown) => x === sign } as unknown as Element)).toEqual([dust]);
  } finally {
    vi.unstubAllGlobals();
  }
});
