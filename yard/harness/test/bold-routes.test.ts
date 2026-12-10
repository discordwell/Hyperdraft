// The bold checks on the scaling measure (BRIEF 5.24; harness unit HJ-A): `bold.spike-proved` (no scaler clears the
// growth line with nothing arranged), `bold.routes` (more than one separate arranged route) and `bold.one-route` (no route
// rides every win). Each passes a sound result, fails one that is missing, stale, measured at another line or that left
// module cards unread, and catches its plant.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Check, Ctx, Game, Plant, Verdict } from "../checks/types.ts";
import spikeProved from "../checks/bold/spike-proved.check.ts";
import routes from "../checks/bold/routes.check.ts";
import oneRoute from "../checks/bold/one-route.check.ts";
import selfStarting from "../plants/bold/self-starting-scaler.plant.ts";
import someHands from "../plants/bold/starts-on-some-hands.plant.ts";
import twoRoutesOne from "../plants/bold/two-routes-one.plant.ts";
import oneRouteWins from "../plants/bold/one-route-wins.plant.ts";
import { plantRoutes, soundRoutes } from "../plants/bold/routes-base.ts";
import { openHarness } from "../checks/registry.ts";
import { ROUTE_SHAPE } from "../../packages/discover/src/routes.ts";
import { LIMITS } from "../targets.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { YARD } from "./toy.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-bold-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();
const onPlant = async (check: Check, p: Plant) => {
  const made = await p.make(game, ctx);
  return check.run(made.game, made.ctx);
};
const sound = (name: string, change: (r: ReturnType<typeof soundRoutes>["result"]) => ReturnType<typeof soundRoutes>["result"] = (r) => r) => plantRoutes(ctx, name, change(soundRoutes(game, "stub").result));
const CHECKS = [spikeProved, routes, oneRoute];

describe("the bold checks on the scaling measure", () => {
  it("pass a sound result: two arranged routes with partners of their own, wins split between them", async () => {
    for (const c of CHECKS) {
      const v = await c.run(game, sound("sound"));
      expect(codes(v), c.id).toEqual([]);
      expect(v.state, c.id).toBe("pass");
    }
    expect((await routes.run(game, sound("sound"))).value).toBe(2);
  });

  it("catch their plants: a self-starting scaler, two routes that are one, one route that takes every win", async () => {
    expect(codes(await onPlant(spikeProved, selfStarting))).toEqual(["bold.self-starting"]);
    expect(codes(await onPlant(routes, twoRoutesOne))).toEqual(["bold.few-routes"]);
    expect((await onPlant(routes, twoRoutesOne)).value).toBe(1);
    expect(codes(await onPlant(oneRoute, oneRouteWins))).toEqual(["bold.one-route"]);
    // HP-A: a scaler some hands of the pool start, though the hands pooled read under the line.
    const some = await onPlant(spikeProved, someHands);
    expect(codes(some)).toEqual(["bold.pool-fed"]);
    expect(some.faults![0]!.message).toMatch(/its partners are the pool's own cards: 8 of 24 hands of three drawn at random from the pool take it over the line by themselves \(33%/);
    expect((await onPlant(routes, someHands)).state).toBe("fail"); // a route the pool starts is no arranged one
    // Each plant breaks only its own check.
    expect((await onPlant(routes, selfStarting)).state).toBe("fail"); // a self-starting route is not an arranged one
    expect((await onPlant(spikeProved, twoRoutesOne)).state).toBe("pass");
    expect((await onPlant(spikeProved, oneRouteWins)).state).toBe("pass");
  });

  it("fail a missing, stale or other-line result, and module cards no statement reaches", async () => {
    for (const c of CHECKS) expect(codes(await c.run(game, { ...ctx, runs: join(root, "none") })), c.id).toEqual(["bold.no-routes"]);
    expect(codes(await spikeProved.run(game, sound("stale", (r) => ({ ...r, contentHash: "0000" }))))).toEqual(["bold.stale-routes"]);
    expect(codes(await routes.run(game, sound("line", (r) => ({ ...r, line: r.line + 1 }))))).toEqual(["bold.routes-line"]);
    // A result measured before HP-A read filler as one draw of a few hands: its verdict among filler turned on the seed.
    const oneDraw = sound("one-draw", (r) => ({ ...r, reads: r.reads.map((x) => ({ ...x, filler: { draws: x.filler.draws, with: x.filler.with, without: x.filler.without } as typeof x.filler })) }));
    expect(codes(await spikeProved.run(game, oneDraw))).toEqual(["bold.stale-routes"]);
    const unread = sound("unread", (r) => ({ ...r, census: { ...r.census, unread: ["a card"] } }));
    expect(codes(await spikeProved.run(game, unread))).toEqual(["bold.unread"]);
    expect(codes(await routes.run(game, unread))).toEqual(["bold.unread"]);
    expect((await oneRoute.run(game, unread)).state).toBe("pass");
  });

  it("leave a share undecided under the least decks, or when the player read took no card", async () => {
    const few = sound("few", (r) => ({ ...r, runs: { ...r.runs!, decks: r.runs!.decks.slice(0, LIMITS["routes.least-decks"].value - 1).map((d) => d) } }));
    expect((await oneRoute.run(game, few)).state).toBe("undecided");
    const none = sound("none-taken", (r) => ({ ...r, runs: { ...r.runs!, decks: r.runs!.decks.map((d) => ({ ...d, added: [] })) } }));
    const v = await oneRoute.run(game, none);
    expect(v.state).toBe("undecided");
    expect(v.evidence).toMatch(/took no card/);
  });

  // The HJ check: bold.routes and bold.one-route filed their faults under L122, a row of the first game's alone, though
  // they hold every game; a fault on any other game named a row that is not its.
  it("file every fault under a row of every game", async () => {
    const h = await openHarness(join(YARD, "harness"));
    const scope = new Map(h.rows.map((r) => [r.id, r.scope]));
    const planted = [await onPlant(spikeProved, selfStarting), await onPlant(routes, twoRoutesOne), await onPlant(oneRoute, oneRouteWins)];
    const rows = planted.flatMap((v) => (v.faults ?? []).map((f) => f.row));
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect([row, scope.get(row!)]).toEqual([row, "every-game"]);
  });

  it("are registered, with their plants, and the measure's numbers are the limits'", async () => {
    const h = await openHarness(join(YARD, "harness"));
    for (const id of ["bold.spike-proved", "bold.routes", "bold.one-route"]) expect(h.registry.checks.has(id), id).toBe(true);
    for (const id of ["bold.self-starting-scaler", "bold.two-routes-one", "bold.one-route-wins"]) expect(h.registry.plants.has(id), id).toBe(true);
    expect(h.registry.refused.filter((r) => r.id.startsWith("bold."))).toEqual([]);
    expect(LIMITS["routes.windows"].value).toEqual([...ROUTE_SHAPE.early, ...ROUTE_SHAPE.late]);
    expect(LIMITS["routes.stress"].value).toBe(ROUTE_SHAPE.stress);
    expect(LIMITS["routes.fights"].value).toEqual([ROUTE_SHAPE.fights, ROUTE_SHAPE.quick]);
    expect(LIMITS["routes.search"].value).toEqual([ROUTE_SHAPE.partners, ROUTE_SHAPE.shortlist]);
    expect(LIMITS["routes.hands"].value).toEqual([ROUTE_SHAPE.hands, ROUTE_SHAPE.handsMost, ROUTE_SHAPE.costHands]);
  });
});
