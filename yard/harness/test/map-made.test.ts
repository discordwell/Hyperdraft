// content.map-made (HP-A; harness-HO.md "Not built": rules no map can meet were made anyway after the generator's
// tries, and only a game's own test said so). It passes the map's fixture and its settled plan, passes a game with no
// map with nothing examined, and fails its two plants: rules that cannot be met, a kind named and never placed. Its own
// walks find a stop off every way and a route with no choice on maps drawn by hand, apart from the core's.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import type { MapState, MapStop } from "../../packages/core/src/index.ts";
import { LAST_STOP } from "../../packages/core/src/index.ts";
import check, { leastChoice, mapCensus, strandedStops } from "../checks/content/map-made.check.ts";
import cannot from "../plants/content/map-cannot-be-met.plant.ts";
import never from "../plants/content/map-kind-never-met.plant.ts";
import { LIMITS } from "../targets.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { game as stubMap } from "../../games/stub-map/content/index.ts";
import { game as plan } from "../../games/stub-map/content/plan.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub-map", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

describe("content.map-made", () => {
  it("passes the map's fixture and its settled plan, every map of every run read", async () => {
    for (const g of [stubMap, plan] as unknown as Game[]) {
      const v = await check.run(g, ctx);
      expect(codes(v)).toEqual([]);
      expect(v.state).toBe("pass");
      expect(v.examined).toBe(LIMITS["map.seeds"].value * g.content.acts.length);
      expect(v.evidence).toMatch(/0 with faults of their own, 0 with a stop off the way to the last fight, 0 with a route of no real choice/);
    }
  });

  it("asks nothing of a run on the lead board", async () => {
    const v = await check.run(scaffold as unknown as Game, ctx);
    expect(v).toMatchObject({ state: "pass", examined: 0, evidence: "the run has no map" });
  });

  it("fails rules no map can meet, though the generator makes a map anyway", async () => {
    const made = await cannot.make(stubMap as unknown as Game, ctx);
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(expect.arrayContaining(["content.map-fault", "content.map-no-choice"]));
    expect(v.faults!.find((f) => f.code === "content.map-no-choice")!.message).toMatch(/a route meets 0 forks/);
    // On a game whose run has no map, the plant gives it rules that cannot be met.
    expect((await check.run((await cannot.make(scaffold as unknown as Game, ctx)).game, ctx)).state).toBe("fail");
  });

  it("names a kind the rules never place", async () => {
    const made = await never.make(plan as unknown as Game, ctx);
    const v = await check.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["content.map-kind-rare"]);
    expect(v.faults![0]!.path).toBe("content map.kinds.vault");
    expect(v.faults![0]!.message).toMatch(/vault \(Vault\) stands on the maps of 0% of runs/);
  });

  it("walks the map itself: a stop off every way, and a route that meets no choice", () => {
    const stop = (id: string, row: number, col: number, kind: string, to: string[]): MapStop => ({ id, row, col, kind, case: null, to });
    const map: MapState = {
      act: 1,
      stops: [stop("1a", 0, 0, "fight", ["2a"]), stop("1b", 0, 1, "fight", ["2b"]), stop("2a", 1, 0, "rest", ["3a"]), stop("2b", 1, 1, "shop", []), { id: "3a", row: 2, col: 0, kind: LAST_STOP, case: null, to: [] }],
      at: null,
      taken: [],
      passed: [],
    };
    expect(strandedStops(map)).toEqual(["1b does not reach the last fight", "2b does not reach the last fight"]);
    expect(leastChoice(map)).toEqual({ forks: 1, kindForks: 0 });
    // The census over a game's seeds counts what it found.
    expect(mapCensus(stubMap as unknown as Game, 20)).toMatchObject({ maps: 20, faulty: 0, stranded: 0, noChoice: 0 });
  });
});
