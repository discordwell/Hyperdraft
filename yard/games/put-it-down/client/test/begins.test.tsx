// A run begins before the lift that is out of order.

import { afterEach, expect, test, vi } from "vitest";
import { forgetComing, hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import { engine } from "../engine.ts";
import client from "../index.tsx";
import { MapPage } from "../pages.tsx";
import { RUN, drawn } from "./drawn.tsx";

const page = (motion: "full" | "reduced" = "full"): string => drawn({ w: 1440, h: 800 }, "desk", (props) => <MapPage {...props} />, { motion }, RUN.chart());

// The street began at the press, and for six seconds one saw a black slab and a yellow box (12-24, on a slow line). And both pages drawn at once kept the first one standing still for twice as long (12-24).
test("the street of a run is drawn before the map under it, and not at all where its pictures have not come", () => {
  afterEach(() => (vi.unstubAllGlobals(), forgetComing()));
  const has = (html: string): readonly boolean[] => ['data-region="begins"', 'data-action-key="go:'].map((x) => html.includes(x)), street = client.needs!("run", engine.observe(RUN.chart()), undefined as never) as readonly string[];
  expect([has(page()), has(page("reduced")), street.length > 0]).toEqual([[true, false], [false, true], true]);
  vi.stubGlobal("Image", class {});
  expect(has(page())).toEqual([false, true]);
  street.forEach(hasLanded);
  expect(has(page())[0]).toBe(true);
});
