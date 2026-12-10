// balance.hard-beatable (L53, L131; harness unit HN-B): the core band read on the getting-good ladder. It fails its plant
// (the reference at one run in ten), passes the plants' sound ladder (the reference at 40%), is undecided under the line
// with the line inside the interval, and reads nothing where no ladder was played.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import band, { hardState } from "../checks/balance/hard-beatable.check.ts";
import atTen from "../plants/balance/reference-at-ten.plant.ts";
import { SOUND_RUNGS, ladderOf, ladderResult, plantResult } from "../plants/players/job-base.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
let root: string;
const ctxOf = (): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null });
const NO_GAME = {} as Game;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "yard-hnb-"));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("balance.hard-beatable", () => {
  it("fails its plant: the reference wins one Hard run in ten", async () => {
    const made = await atTen.make(NO_GAME, ctxOf());
    const v = await band.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.value).toBe(10);
    expect(v.faults!.map((f) => f.code)).toEqual(["balance.hard-unbeaten"]);
  });

  it("passes a ladder whose reference wins 40%", async () => {
    const v = await band.run(NO_GAME, plantResult(ctxOf(), "sound", "F2", ladderResult("stub", "F2", ladderOf(SOUND_RUNGS))));
    expect([v.state, v.value, v.faults]).toEqual(["pass", 40, []]);
    expect(v.evidence).toMatch(/the reference wins 40% \[\d+(\.\d+)?, \d+(\.\d+)?\] of \d+ Hard runs; the line is 25% or more/);
  });

  it("is undecided under the line with the line inside its interval", () => {
    expect([hardState(22, [15, 30], 25), hardState(10, [5, 16], 25), hardState(25, [18, 32], 25)]).toEqual(["undecided", "fail", "pass"]);
  });

  it("reads nothing, and fails, where no ladder was played", async () => {
    const v = await band.run(NO_GAME, { ...ctxOf(), runs: join(root, "none") });
    expect([v.state, v.examined, v.faults![0]!.code]).toEqual(["fail", 0, "players.no-result"]);
  });
});
