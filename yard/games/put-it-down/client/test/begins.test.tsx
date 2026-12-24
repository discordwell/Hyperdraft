// A run begins before the lift that is out of order; nobody sees it again in the middle of one.

import { expect, test } from "vitest";
import { MapPage } from "../pages.tsx";
import { engine } from "../engine.ts";
import { RUN, drawn } from "./drawn.tsx";

test("it stands over the map of a run in which nothing has been done, and with no motion it does not", () => {
  const seen = (run = RUN.chart(), motion: "full" | "reduced" = "full"): boolean => drawn({ w: 1440, h: 800 }, "desk", (props) => <MapPage {...props} />, { motion }, run).includes('data-region="begins"');
  expect([seen(), seen(RUN.chart(), "reduced"), seen(engine.starts!["shore"]!(1))]).toEqual([true, false, false]);
});
