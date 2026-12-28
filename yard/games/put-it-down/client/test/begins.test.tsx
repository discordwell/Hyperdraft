// A run begins before the lift that is out of order.

import { afterEach, expect, test, vi } from "vitest";
import { forgetComing, hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import { engine } from "../engine.ts";
import client from "../index.tsx";
import { MapPage } from "../pages.tsx";
import type { Fight } from "../../fight/beam.ts";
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

// A run opened anew on a floor of the siesta: whoever slept there stood on the lid wide awake until something was done, for nobody had asked for the picture of him asleep (12-28).
test("a landing waits for the picture of whoever lies asleep on it", () => {
  const obs = engine.observe(RUN.fight())!, page = obs.page as { readonly at: "fight"; readonly fight: Fight }, who = page.fight.who.map((w, i) => (i === 0 ? { ...w, nap: "lies" as const } : w));
  const asks = (o: typeof obs): number => (client.needs!("fight", o, undefined as never) as readonly string[]).filter((url) => url.includes(`foe.${who[0]!.id}.sleeps`)).length;
  expect([asks(obs), asks({ ...obs, page: { ...page, fight: { ...page.fight, who } } } as typeof obs)]).toEqual([0, 1]);
});
