// A number read where nobody wins says so (the HT check's "Not held" 3): players.wins-through fails a growth measure
// whose player wins no run taking no card, and balance.growth-pays reads such a measure as untrusted, saying why; a
// sound one passes.

import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import wins from "../checks/players/wins-through.check.ts";
import growth from "../checks/balance/growth-pays.check.ts";
import { nobodyWins } from "../checks/content/lab-result.ts";
import nobody from "../plants/players/nobody-wins.plant.ts";
import { soundGrowth } from "../plants/balance/growth-base.ts";
import { plantLab } from "../plants/content/lab-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = testDir("yard-wins-");
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: "test" };

describe("a measure read where nobody wins", () => {
  it("passes a game whose measuring player wins through", async () => {
    const v = await wins.run(game, plantLab(ctx, "sound", "growth", soundGrowth(game, "stub", {})));
    expect(v.state).toBe("pass");
    expect(v.value).toBeGreaterThanOrEqual(5);
  });

  it("fails its plant, every run lost, and the growth band reads untrusted, saying why", async () => {
    const made = await nobody.make(game, ctx);
    const v = await wins.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["players.nobody-wins"]);
    expect(v.faults![0]!.message).toMatch(/wins 0 of 120 runs on Hard with the starter/);
    const c = await growth.run(made.game, made.ctx);
    expect(c.state).toBe("untrusted");
    expect(c.evidence).toMatch(/untrusted: the measuring player wins 0 of 120 runs past act 1's boss/);
  });

  it("says nothing of a measure read where its player wins enough", () => {
    expect(nobodyWins(5, 200, "by the run's end")).toBeNull();
    expect(nobodyWins(4, 200, "by the run's end")).toMatch(/wins 4 of 200 runs by the run's end/);
  });
});

import growthUse from "../checks/players/growth-use.check.ts";
import unused from "../plants/players/growth-unused.plant.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

describe("players.growth-use (sim:growth as a check)", () => {
  it("lists a player a person out-grows on a reading of this build, and says the runs of other builds left out", async () => {
    const made = await unused.make(game, { ...ctx, plant: null });
    const v = await growthUse.run(made.game, made.ctx);
    expect(v.entries).toHaveLength(1);
    expect(v.evidence).toMatch(/a person's runs of this build: 5 \(2 of other builds left out\); a person out-grows the player/);
  });

  it("sets aside a reading of another build", async () => {
    const made = await unused.make(game, { ...ctx, plant: null });
    const other = { ...game, content: { ...game.content, starterDeck: [...game.content.starterDeck, game.content.starterDeck[0]!] } };
    const v = await growthUse.run(other, made.ctx);
    expect(v.examined).toBe(0);
    expect(v.evidence).toMatch(/set aside/);
    expect(v.state).toBe("untrusted");
  });

  it("is untrusted, never a pass, with no reading of this build (the run-blind ask)", async () => {
    const v = await growthUse.run(game, { ...ctx, plant: "growth-none", runs: "/nowhere/runs" });
    expect([v.state, v.examined]).toEqual(["untrusted", 0]);
    expect(v.evidence).toMatch(/^untrusted: no reading at /);
  });
});
