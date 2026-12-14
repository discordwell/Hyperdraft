// The HX check: the pool band fails a run shown the same cards again and again (LN332), which the count-on line cannot
// see when the offers pick different ones each run (plant balance.pool-same-again).

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import band from "../checks/balance/pool-seen.check.ts";
import sameAgain from "../plants/balance/pool-same-again.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
let root: string;
let stub: Game;
const ctxOf = (): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null });

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "yard-hxck-pool-"));
  stub = await loadGame("stub");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("balance.pool-seen, the HX check's plant", () => {
  it("fails a run shown the same uncommons again and again, naming what an even draw would show", async () => {
    const made = await sameAgain.make(stub, ctxOf());
    const v = await band.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => `${f.code} ${f.path} ${f.row}`)).toEqual(["balance.pool-same-again cards:uncommon LN332"]);
    expect(v.faults![0]!.message).toMatch(/^a run is shown the same uncommon cards again and again: 2\.2 different of .* shown a run from a pool of 36, where an even draw from the pool shows 16\.2; a given one is shown in 6% of runs against 45% by an even draw, under 0\.6 of it \(pool\.same-again-share†\)$/);
  });
});
