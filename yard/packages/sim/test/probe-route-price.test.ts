// The route-priced hard-fight rule of probe U0-2 (bin/probes/route-price.ts), on a hand-made map.
import { describe, expect, it } from "vitest";
import type { Game, MapStopView, MapView } from "@yard/core";
import { Route, recovering } from "../bin/probes/route-price.ts";

const game = {
  content: {
    map: {
      kinds: {
        fight: { does: { does: "fight", tier: "normal" } },
        hard: { does: { does: "fight", tier: "elite" } },
        rest: { does: { does: "either", of: ["rest", "study"] } },
        shop: { does: { does: "fence" } },
      },
    },
  },
} as unknown as Game;

const stop = (id: string, kind: string, row: number, been?: "taken"): MapStopView => ({ id, kind, row, col: 0, says: "", ...(been === undefined ? {} : { been }) }) as MapStopView;

/** a(fight) -> b(hard) -> {c(fight) -> e(rest), d(shop) -> f(fight) -> g(rest)}; a -> h(fight) -> d. */
function map(taken: readonly string[] = []): MapView {
  const stops = [
    ["a", "fight", 0],
    ["b", "hard", 1],
    ["h", "fight", 1],
    ["c", "fight", 2],
    ["d", "shop", 2],
    ["e", "rest", 3],
    ["f", "fight", 3],
    ["g", "rest", 4],
  ].map(([id, kind, row]) => stop(id as string, kind as string, row as number, taken.includes(id as string) ? "taken" : undefined));
  const paths: [string, string][] = [["a", "b"], ["a", "h"], ["b", "c"], ["b", "d"], ["h", "d"], ["c", "e"], ["d", "f"], ["f", "g"]];
  return { stops, paths, kinds: {}, at: null, next: ["a"], rows: 5, hidden: 0 } as unknown as MapView;
}

const prices = { floor: 20, q90: [30], plain: [10] };

describe("route-priced hard fights", () => {
  it("counts the fewest fights from a hard stop to the next rest", () => {
    const r = new Route(game, map());
    expect(r.fightsAfter("b")).toBe(1);
    expect(r.fightsFrom("a")).toBe(3);
    expect(r.hardFree("a")).toBe(true);
    expect(r.hardFree("b")).toBe(false);
  });

  it("admits a hard stop only when HP less its 90th-percentile loss less the fights to the rest stays at the floor", () => {
    const r = new Route(game, map());
    expect(r.affordable("b", 60, 1, prices)).toBe(true);
    expect(r.affordable("b", 59, 1, prices)).toBe(false);
  });

  it("forecasts the HP at a far hard stop's door along the way there", () => {
    const r = new Route(game, map());
    expect(r.nearestAffordable("a", 70, 80, 24, 1, prices)).toBe(1);
    expect(r.nearestAffordable("a", 69, 80, 24, 1, prices)).toBe(null);
    expect(r.nearestAffordable("h", 80, 80, 24, 1, prices)).toBe(null);
  });

  it("reads a hard fight with no rest since from the map's taken stops", () => {
    expect(recovering(new Route(game, map()), map(["a", "b"]))).toBe(true);
    expect(recovering(new Route(game, map()), map(["a", "b", "c", "e"]))).toBe(false);
    expect(recovering(new Route(game, map()), map(["a", "h"]))).toBe(false);
  });
});
