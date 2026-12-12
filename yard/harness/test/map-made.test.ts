// content.map-made (HP-A; harness-HO.md "Not built": rules no map can meet were made anyway after the generator's
// tries, and only a game's own test said so). It passes the map's fixture and its settled plan, passes a game with no
// map with nothing examined, and fails its two plants: rules that cannot be met, a kind named and never placed. Its own
// walks find a stop off every way and a route with no choice on maps drawn by hand, apart from the core's.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import type { MapState, MapStop } from "../../packages/core/src/index.ts";
import { LAST_STOP } from "../../packages/core/src/index.ts";
import check, { leastChoice, mapCensus, strandedStops, unmetRules } from "../checks/content/map-made.check.ts";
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

  it("names a kind the rules never place, whatever map the plant is given", async () => {
    // HP check: on the map's fixture the planted rest of weight 0 stood before the last fight on 58% of runs (the
    // default row before it takes every rest kind, and the generator falls back to it after a rest), so the plant
    // planted nothing there.
    for (const g of [plan, stubMap] as unknown as Game[]) {
      const made = await never.make(g, ctx);
      const v = await check.run(made.game, made.ctx);
      expect(codes(v)).toEqual(["content.map-kind-rare"]);
      expect(v.faults![0]!.path).toBe("content map.kinds.vault");
      expect(v.faults![0]!.message).toMatch(/vault \(Vault\) stands on the maps of 0% of runs/);
    }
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

  // HP check: rules a run can never meet passed, because no map shows them: a scene on a row no run reaches or in an
  // act the game has not, a follow-up whose first piece no stop deals, and a piece whose own row is past the last row.
  it("fails a scene, a follow-up or a piece's row that no run of the game can ever meet", async () => {
    const rules = (plan as unknown as Game).content.map!;
    const scene = (id: string, act: number, row: number) => ({ id, act, row, panels: [[{ when: [], panel: `scene/${id}`, says: null }]] });
    const broken = (over: object): Game => ({ ...(plan as unknown as Game), content: { ...(plan as unknown as Game).content, map: { ...rules, ...over } } }) as unknown as Game;
    const cases: [object, RegExp][] = [
      [{ scenes: [...(rules.scenes ?? []), scene("scaffold_far", 1, rules.rows + 1)] }, /scaffold_far is on row 13, and a run of act 1 reaches rows 1 to 12/],
      [{ scenes: [...(rules.scenes ?? []), scene("scaffold_act3", 3, 2)] }, /scaffold_act3 plays in act 3, which the game has not/],
      [{ follows: { ...rules.follows, scaffold_pool_rack: "scaffold_nowhere" } }, /scaffold_pool_rack follows scaffold_nowhere, which no stop of any act deals/],
      [{ follows: { ...rules.follows, scaffold_nowhere: "scaffold_pool_rack" } }, /the follow-up scaffold_nowhere stands in no kind dealt as the player enters/],
      [{ caseRows: { ...rules.caseRows, scaffold_pool_rack: rules.rows } }, /scaffold_pool_rack's own row 12 is past the last row of stops \(11\)/],
      // Ask delve T7-pay-order: a kind with no word, read first on the page at T7, is the content's here.
      [{ kinds: { ...rules.kinds, [Object.keys(rules.kinds)[0]!]: { ...Object.values(rules.kinds)[0]!, word: " " } } }, /the kind \w+ has no word a player reads/],
      [{ last: { word: "" } }, /the act's last fight has no word a player reads/],
    ];
    expect(unmetRules(plan as unknown as Game)).toEqual([]);
    for (const [over, says] of cases) {
      const v = await check.run(broken(over), ctx);
      expect(v.state, String(says)).toBe("fail");
      expect(codes(v)).toEqual(["content.map-unmet"]);
      expect(v.faults!.map((f) => f.message).join("\n")).toMatch(says);
    }
  });
});
