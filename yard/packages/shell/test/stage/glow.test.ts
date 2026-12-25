// The light of the whole stage for what a game built up to (director.ts `glowAt`).
// Regression (filmed, 2026-12-24): five foes struck 200 ms apart, and half the picture went pale and dark again with each.

import { expect, it } from "vitest";
import { Director } from "../../src/stage/director.ts";
import { fixtureTable, scene, tableEnv } from "./fixture.ts";

it("the light is no flicker in a row of blows: it comes up three times in a second at the most", () => {
  for (const apart of [60, 120, 200, 260, 340]) for (const grows of [-0.05, 0.05]) {
    const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "own", defeat: "stays" } } })));
    d.place(scene([{ id: "e1", weight: "small" }]), 0);
    const ups: number[] = [];
    let least = 0, before = 0, up = false;
    for (let t = 1000; t < 1000 + 12 * apart; t += 5) {
      const n = (t - 1000) / apart;
      if (Number.isInteger(n)) d.hit("e1", 40, false, null, t, 120, 0.7 + grows * (n - 6));
      const now = d.glowAt(t);
      if (!up && now >= least + 0.1) up = ups.push(t) > 0;
      else if (up && now < before) [up, least] = [false, now];
      least = Math.min(least, now);
      before = now;
    }
    expect(ups.length).toBeGreaterThan(0);
    for (const t of ups) expect(ups.filter((x) => x >= t && x < t + 1000).length, `${apart} ms apart: ${ups.join(" ")}`).toBeLessThanOrEqual(3);
  }
});
