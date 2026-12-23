// A player came to the second shop of an act with 8 pearls, two rows after the first, and could pay for two things of eleven (2026-12-23).

import { expect, it } from "vitest";
import type { MapStop } from "../../../packages/core/src/index.ts";
import { seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { tracks } from "../content/tracks.ts";

it("from one shop to the next there are four rows at least, by every road of an act", () => {
  const near: string[] = [];
  let shops = 0;
  for (let n = 1; n <= 40; n++) for (const act of [1, 2, 3] as const) {
    const { stops } = tracks(game, seed(n), act, {}), after = (s: MapStop) => stops.filter((o) => s.to.includes(o.id));
    for (const shop of stops.filter((s) => s.kind === "shop")) {
      shops++;
      let on = after(shop);
      for (let rows = 1; rows < 4; rows++, on = on.flatMap(after)) if (on.some((s) => s.kind === "shop")) near.push(`${n}, act ${act}: ${rows} after ${shop.id}`);
    }
  }
  expect(shops).toBeGreaterThan(240);
  expect(near).toEqual([]);
});
