// A run begins before the lift that is out of order; nobody sees it again in the middle of one.

import { expect, test } from "vitest";
import { BEGINS } from "../begins.tsx";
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
