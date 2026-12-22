// A reading of whether the measuring player is the cause that is not settled on the runs a budget bought (harness unit
// ID, item 3; discover's cause.ts, verdict "open") is said and faulted nowhere: the growth measure beside it stays
// trusted, and content.player-cause lists nothing.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import growth from "../checks/balance/growth-pays.check.ts";
import cause from "../checks/content/player-cause.check.ts";
import { playerCausePath } from "../checks/content/lab-result.ts";
import { soundGrowth } from "../plants/balance/growth-base.ts";
import { plantLab } from "../plants/content/lab-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const game = scaffold as unknown as Game;
const root = testDir("yard-id-cause-open-");
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: "test" };

describe("a player-cause reading not settled on its budget", () => {
  it("is said, and faults nothing beside it", async () => {
    const c = plantLab(ctx, "id-cause-open", "growth", soundGrowth(game, "stub", { "draft:judged": 0.15 }));
    const file = playerCausePath(c);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify({ tool: "player-cause", game: "stub", arm: "the starter on Hard, dev seeds 0 to 199", verdict: "open", reasons: ["not settled on the runs read, so faulted nowhere: the turns beaten on 30 of 200 runs"] }));
    const d = await growth.run(game, c);
    expect(d.state).toBe("pass");
    expect(d.evidence).toMatch(/whether the measuring player is the cause is not settled on the runs read, so faulted nowhere \(not settled on the runs read, so faulted nowhere: the turns beaten on 30 of 200 runs/);
    const v = await cause.run(game, c);
    expect(v.entries ?? []).toEqual([]);
    expect(v.evidence).toMatch(/whether the measuring player is the cause on the starter on Hard, dev seeds 0 to 199 is not settled on the runs read, so faulted nowhere/);
  });
});
