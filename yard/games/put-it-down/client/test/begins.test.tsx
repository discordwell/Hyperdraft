// A run begins before the lift that is out of order; nobody sees it again in the middle of one.

import { afterEach, expect, test, vi } from "vitest";
import { forgetComing, hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import { BEGINS, CLEARS } from "../begins.tsx";
import { engine } from "../engine.ts";
import client from "../index.tsx";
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
test("the page a run begins on names the pictures of its street, and the run begins on its map where they have not come", () => {
  afterEach(() => (vi.unstubAllGlobals(), forgetComing()));
  const run = RUN.chart(), street = client.needs!("run", engine.observe(run)) as readonly string[];
  const seen = (): boolean => drawn({ w: 1440, h: 800 }, "desk", (props) => <MapPage {...props} />, {}, run).includes('data-region="begins"');
  vi.stubGlobal("Image", class {});
  expect([street.length, seen()]).toEqual([5, false]);
  street.forEach(hasLanded);
  expect(seen()).toBe(true);
});
