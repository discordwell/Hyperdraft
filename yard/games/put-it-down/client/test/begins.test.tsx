// A run begins before the lift that is out of order; nobody sees it again in the middle of one.

import { afterEach, expect, test, vi } from "vitest";
import { WAITS } from "../ahead.ts";
import { BEGINS, CLEARS, streetComes } from "../begins.tsx";
import { engine } from "../engine.ts";
import { MapPage } from "../pages.tsx";
import { RUN, drawn } from "./drawn.tsx";

test("it stands over the map of a run in which nothing has been done, and with no motion it does not", () => {
  const seen = (run = RUN.chart(), motion: "full" | "reduced" = "full"): boolean => drawn({ w: 1440, h: 800 }, "desk", (props) => <MapPage {...props} />, { motion }, run).includes('data-region="begins"');
  expect([seen(), seen(RUN.chart(), "reduced"), seen(engine.starts!["shore"]!(1))]).toEqual([true, false, false]);
});

test("the man underneath hangs the sign, steps in and goes up, and all of it takes five seconds at most", () => {
  const html = drawn({ w: 1440, h: 800 }, "desk", (props) => <MapPage {...props} />, {}, RUN.chart());
  expect([...html.matchAll(/data-in-street="(man[^"]*)"/g)].map((m) => m[1]).sort()).toEqual(["man.below.goes", "man.below.hangs"]);
  expect([html.match(/data-lift-door=/g)?.length, html.includes("data-his-light")]).toEqual([2, true]);
  expect(Object.values(BEGINS).reduce<number>((a, b) => a + b, 0)).toBeLessThanOrEqual(5000);
});

// The notice hung over his face as he stepped in (12-24).
test("his face is seen until the doors shut: the notice never comes down to his head, however far it swings", () => {
  expect(CLEARS.sign).toBeLessThan(CLEARS.head);
});

// Both drawn at once kept the first page standing still for twice as long (12-24).
test("the street of a first run is drawn before the map under it", () => {
  const html = drawn({ w: 1440, h: 800 }, "desk", (props) => <MapPage {...props} />, {}, RUN.chart());
  expect([html.includes('data-region="begins"'), html.includes('data-action-key="go:')]).toEqual([true, false]);
  expect(drawn({ w: 1440, h: 800 }, "desk", (props) => <MapPage {...props} />, { motion: "reduced" }, RUN.chart())).toContain('data-action-key="go:');
});

// Regression (12-24, a slow line): the street began at the press, and for six seconds one saw a black slab and a yellow box.
test("a run waits for the pictures of its street, five seconds and no longer, and begins on its map where they do not come", async () => {
  afterEach(() => (vi.useRealTimers(), void vi.unstubAllGlobals()));
  vi.useFakeTimers();
  const asked: { src: string; onload: () => void }[] = [];
  vi.stubGlobal("Image", class { src = ""; onload = (): void => {}; constructor() { asked.push(this); } decode = (): Promise<void> => Promise.resolve(); });
  const seen = (): boolean => drawn({ w: 1440, h: 800 }, "desk", (props) => <MapPage {...props} />, {}, RUN.chart()).includes('data-region="begins"');
  const SETS = { motion: "full", speed: "normal" } as never;
  let goes = false;
  void streetComes(true, SETS).then(() => (goes = true));
  await vi.advanceTimersByTimeAsync(WAITS - 100);
  expect([asked.length, goes, seen()]).toEqual([5, false, false]);
  await vi.advanceTimersByTimeAsync(200);
  expect([goes, seen()]).toEqual([true, false]);
  asked.forEach((im) => im.onload());
  await vi.advanceTimersByTimeAsync(1);
  expect(seen()).toBe(true);
});
