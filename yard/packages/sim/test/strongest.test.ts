// The strongest player of each game, as players/strongest.json says it: a route is taken up only where it was measured to
// win more, and its numbers are that game's.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { readRouteNumbers } from "../src/route-price.ts";
import type { Strongest } from "../src/strongest.ts";
import { strongestOf, strongestRoute } from "../src/strongest.ts";

const YARD = join(import.meta.dirname, "../../..");
const all = Object.entries((JSON.parse(readFileSync(join(YARD, "packages/sim/players/strongest.json"), "utf8")) as { games: Record<string, Strongest> }).games);

describe("the strongest players", () => {
  it.each(all)("%s: goes by a route only where the route won more, by its own numbers", (id, s) => {
    expect(readManifest(id).id).toBe(id);
    expect(s.wins.won).toBeLessThanOrEqual(s.wins.of);
    if (s.route === undefined) return expect(strongestRoute(YARD, id)).toBeNull();
    expect(s.routeGain!.route).toBe(s.route.name);
    expect(s.routeGain!.interval[0]).toBeGreaterThan(0);
    const at = strongestRoute(YARD, id)!;
    expect(at.name).toBe(s.route.name);
    expect(readRouteNumbers(readFileSync(join(YARD, at.numbers), "utf8")).game).toBe(id);
  });

  it("says nothing of a game nobody measured", () => {
    expect(strongestOf(YARD, "stub-map")).toBeNull();
    expect(strongestRoute(YARD, "stub-map")).toBeNull();
    expect(strongestRoute(join(YARD, "no-such"), "stub-map")).toBeNull();
  });
});
