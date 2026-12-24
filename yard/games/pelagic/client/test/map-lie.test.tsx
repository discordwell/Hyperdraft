// How the map of an act lies on its slope (map-lie.ts): every run's in its own way, and what a player reads off it holds
// for all of them.

import { describe, expect, it } from "vitest";
import { initialRun, makeMap, mapView, seed } from "../../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { game } from "../../content/index.ts";
import { along, chartOf, waitsAt } from "../map-lie.ts";
import { HER_W } from "../slope.tsx";
import { placeOfRow } from "../stays.tsx";

const mapOf = (n: number, act: 1 | 2 | 3): MapFacts => {
  const run = { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act };
  return mapView(game, { ...run, map: makeMap(game, run, act) }) as MapFacts;
};
const maps = [1, 2, 3, 4, 5, 6].flatMap((n) => ([1, 2, 3] as const).map((act) => ({ act, map: mapOf(n, act) })));
/** As many as are ever asked about, each with as much to say as they have. */
const FOUR = ["Nip", "Scraps", "Rockfish", "Wreckfish"].map((name) => ({ card: { name, text: "2 damage to a foe. If that sinks it, drop 1 more food." }, n: 3 }));
const DESK = { w: 1728, h: 890 };

describe("the map on its slope", () => {
  it.each([["desk", DESK], ["phone", { w: 828, h: 900 }]] as const)("on a %s: no two stops under one finger, and every current runs down", (laid, box) => {
    for (const { act, map } of maps) {
      const c = chartOf(map, act, box, laid), at = map.stops.map((s) => c.at(s.id));
      for (const [i, p] of at.entries()) for (const q of at.slice(i + 1)) expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThanOrEqual(PHONE.tap);
      for (const [a, b] of map.paths) {
        const way = c.way(a, b), ys = Array.from({ length: 21 }, (_, i) => along(way, i / 20).y);
        for (let i = 1; i < ys.length; i++) expect(ys[i]!).toBeGreaterThanOrEqual(ys[i - 1]! - 0.01);
      }
    }
  });

  it("lies the same all through a run, whatever its stops have become, and unlike another run's", () => {
    const [{ act, map }, other] = [maps[0]!, maps[3]!];
    const later: MapFacts = { ...map, at: map.stops[0]!.id, stops: map.stops.map((s, i) => (i === 0 ? { ...s, been: "taken" } : i === 1 ? { ...s, been: "passed" } : s)) };
    const places = (m: MapFacts) => m.stops.map((s) => chartOf(m, act, DESK, "desk").at(s.id));
    expect(places(later)).toEqual(places(map));
    expect(places(other.map)).not.toEqual(places(map));
  });

  // Regression (the lead, 2026-12-23): at the start of a run she and her health lay over two of the three dens open to her.
  it.each([["desk", DESK], ["desk", { w: 1280, h: 680 }], ["phone", { w: 828, h: 900 }]] as const)("on a %s of %o: she waits beside the stops an act begins with and over none", (laid, box) => {
    for (const { act, map } of maps) {
      const c = chartOf(map, act, box, laid), first = map.stops.filter((s) => (s.row ?? 0) === 0).map((s) => s.id);
      const her = waitsAt(map, c, first, HER_W[laid]);
      for (const p of first.map(c.at)) expect(Math.abs(p.x - her.x), `act ${act}`).toBeGreaterThanOrEqual(0.9 * ((HER_W[laid] + c.picture.w) / 2));
    }
  });

  // Regression (2026-12-23, the owner's side): "Who stays home?" stood over the lowest row of the map.
  it.each([[1728, 934], [1440, 900], [1280, 720], [1024, 768]])("has no stop under the sand of who stays home, in a window of %i by %i", (w, h) => {
    const made = boxFor({ w, h }, "desk");
    if (!made.ok) throw new Error("no box");
    const { bank } = placeOfRow(made.box, "board", FOUR);
    for (const { act, map } of maps) {
      const c = chartOf(map, act, made.box.size, "desk");
      for (const { id, kind } of map.stops.filter((s) => s.kind !== "last")) {
        const { x, y } = c.at(id);
        expect(x - c.picture.w / 2 >= bank.x + bank.w ? 0 : Math.max(0, Math.round(y + c.picture.h / 2 - bank.y)), `act ${act}, ${kind} ${id}`).toBeLessThanOrEqual(3);
      }
    }
  });
});
