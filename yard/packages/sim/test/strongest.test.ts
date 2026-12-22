// The strongest player of each game, as players/strongest.json says it: a thing is taken up only where it was measured to
// win more, and a route's numbers are that game's.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseFlags } from "../src/cli.ts";
import { readRouteNumbers } from "../src/route-price.ts";
import type { Strongest } from "../src/strongest.ts";
import { strongestOf, takenUp } from "../src/strongest.ts";

const YARD = join(import.meta.dirname, "../../..");
const all = Object.entries((JSON.parse(readFileSync(join(YARD, "packages/sim/players/strongest.json"), "utf8")) as { games: Record<string, Strongest> }).games);

describe("the strongest players", () => {
  it.each(all)("%s: takes up only what won more", (id, s) => {
    expect(s.wins.won).toBeLessThanOrEqual(s.wins.of);
    const { flags, route } = takenUp(YARD, id);
    for (const laid of [...(s.flags === undefined ? [] : [s.flags]), ...(route === null ? [] : [`--route ${route.name}`])]) {
      const won = s.tried!.filter((t) => t.laid === laid && t.interval[0] > 0 && t.p < 0.05);
      expect(won, `${laid} was measured to win more`).not.toEqual([]);
    }
    // The game may be hosted from a branch of its own and not be in this tree, so its flags are read for another.
    expect(() => parseFlags(["--game", "stub-map", ...flags])).not.toThrow();
    if (route !== null) expect(readRouteNumbers(readFileSync(join(YARD, route.numbers), "utf8")).game).toBe(id);
  });

  it("takes up nothing in a game nobody measured", () => {
    const nothing = { flags: [], route: null };
    expect(strongestOf(YARD, "stub-map")).toBeNull();
    expect(takenUp(YARD, "stub-map")).toEqual(nothing);
    expect(takenUp(join(YARD, "no-such"), "stub-map")).toEqual(nothing);
  });
});
