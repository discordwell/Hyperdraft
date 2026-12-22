// content.route-gain (HP-A; HO-C measured a planned route against a random one on a copy of the map's fixture whose
// fights hurt, 56% against 25%): a map game's planned route is shown to beat a random one on Hard. Read on results the
// sim's own measure writes, played here: the fixture with fights that hurt passes; the fixture as it is, whose row
// before the last fight is all rests, so every route meets it whole, fails (its choices do not matter); the plant, two
// arms the same, fails; a missing, stale or short result fails; a run on the lead board asks nothing.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { contentHash } from "../../packages/core/src/index.ts";
import type { BotSpec, RouteGainMeasured } from "../../packages/sim/src/index.ts";
import { RandomRoute, makeBot, newStats, playMeasuredRun, routeGain } from "../../packages/sim/src/index.ts";
import check from "../checks/content/route-gain.check.ts";
import idle from "../plants/content/route-idle.plant.ts";
import { LIMITS } from "../targets.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { game as stubMap } from "../../games/stub-map/content/index.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const root = testDir("yard-route-gain-");
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctxIn = (runs: string): Ctx => ({ gameId: "stub-map", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null, runs });
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => (v.faults ?? []).map((f) => f.code).sort();

/** The fixture with fights that hurt: the dummy's Swing at 15, played by a player that takes no card (`PLAYER`). */
const hurt = ((g: Game): Game => ({
  ...g,
  content: { ...g.content, enemies: Object.fromEntries(Object.entries(g.content.enemies).map(([k, e]) => [k, { ...e, pattern: { ...e.pattern, actions: [{ ...e.pattern.actions[0]!, effect: [{ op: "attack" as const, amount: 15, times: 1 }] }, ...e.pattern.actions.slice(1)] } }])) as Game["content"]["enemies"] },
}))(stubMap as unknown as Game);

/** Taking cards, the player wins this small map by any route; with the starter alone its route decides. */
const PLAYER: BotSpec = { bot: "t2", draft: { kind: "none" } };

/** The sim's route gain on `g`, written where the band reads it, as `pnpm sim:route-gain --hard` writes it. */
function measured(g: Game, name: string, seeds: number = LIMITS["map.route-seeds"].value): Ctx {
  const run = (bot: ReturnType<typeof makeBot> | RandomRoute) => Array.from({ length: seeds }, (_, i) => playMeasuredRun(g, i + 1, bot, newStats(), { difficulty: "hard", cap: 20_000, tier0: "off" }));
  const gain = routeGain(run(makeBot(g, PLAYER)), run(new RandomRoute(makeBot(g, PLAYER), 17)));
  const runs = join(root, name);
  const file = join(runs, "stub-map", "lab", "route-gain.json");
  mkdirSync(dirname(file), { recursive: true });
  const m: RouteGainMeasured = { tool: "sim:route-gain", game: "stub-map", contentHash: contentHash(g.content), difficulty: "hard", player: "--bot t2 --draft none", seeds: `dev[1..${seeds + 1})`, gain };
  writeFileSync(file, JSON.stringify(m));
  return ctxIn(runs);
}

describe("content.route-gain", () => {
  it("passes a map whose fights hurt, where a planned route wins more than a random one", async () => {
    const v = await check.run(hurt, measured(hurt, "hurt"));
    expect(codes(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(LIMITS["map.route-seeds"].value);
    expect(v.interval![0]).toBeGreaterThan(0);
  }, 1_800_000);

  it("fails the fixture as it is, whose route makes no difference, and the plant whose two arms are the same", async () => {
    const v = await check.run(stubMap as unknown as Game, measured(stubMap as unknown as Game, "plain"));
    expect(codes(v)).toEqual(["content.route-idle"]);
    expect(v.faults![0]!.message).toMatch(/^the route a player plans is not shown to beat a random one on Hard: planned 100\.0% won against random 100\.0%, a gain of 0\.0 points/);
    const made = await idle.make(stubMap as unknown as Game, ctxIn(join(root, "none")));
    expect(codes(await check.run(made.game, made.ctx))).toEqual(["content.route-idle"]);
    // The plant gives a game with no map one, so it is caught there too.
    const onBoard = await idle.make(scaffold as unknown as Game, ctxIn(join(root, "none")));
    expect((await check.run(onBoard.game, onBoard.ctx)).state).toBe("fail");
  }, 1_800_000);

  it("fails a result that is missing, of other content or short, and asks nothing of a run on the lead board", async () => {
    expect(codes(await check.run(stubMap as unknown as Game, ctxIn(join(root, "nowhere"))))).toEqual(["content.no-route-gain"]);
    const ctx = measured(hurt, "short", 10);
    expect(codes(await check.run(hurt, ctx))).toEqual(["content.few-route-seeds"]);
    expect(codes(await check.run(stubMap as unknown as Game, measured(hurt, "other", 10)))).toEqual(["content.stale-route-gain"]);
    expect(await check.run(scaffold as unknown as Game, ctxIn(join(root, "nowhere")))).toMatchObject({ state: "pass", examined: 0 });
  }, 1_800_000);
});
