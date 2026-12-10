// Ask T6-art-hint: a game whose manifest names no art run (the third game before its style stage's synthesis) failed the
// art checks with "has no art run on disk (set YARD_ART_RUNS to its folder)" and the fix "pull the art run (git lfs
// pull) or set YARD_ART_RUNS", neither of which helps: the art run is read from the manifest first. The verdict now says
// what is true (the game names no art run yet), and what the stage does about it: read before the style stage, which
// writes the block at its synthesis, it is a note (undecided); at the style stage it fails with a fix that works for a
// draft (its own folder's check); after it, it fails for the block the style stage did not write.

import { afterEach, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import hue from "../checks/art/hue-spread.check.ts";
import vibrancy from "../checks/art/vibrancy-and-busyness.check.ts";
import { NOT_YET } from "../checks/art/run.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx = (stage: string | null): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nonexistent", stamp: STAMP, workers: 0, plant: null, stage: stage as never });
const NO_GAME = {} as Game;
const before = process.env["YARD_ART_RUNS"];
afterEach(() => (before === undefined ? delete process.env["YARD_ART_RUNS"] : (process.env["YARD_ART_RUNS"] = before)));

describe("the art checks on a game whose manifest names no art run", () => {
  it("say so at the style stage, and what its synthesis does, with no folder to set", async () => {
    for (const check of [hue, vibrancy]) {
      const v = await check.run(NO_GAME, ctx("T6"));
      expect([v.state, v.examined, v.faults!.map((f) => f.code)]).toEqual(["fail", 0, ["art.no-art-block"]]);
      const f = v.faults![0]!;
      expect(f.message).toBe("stub names no art run yet: yard/games/stub/game.json has no art block, which the style stage (T6) writes at its synthesis, so this check has no kept finals to read");
      expect(`${f.message} ${f.fix}`).not.toMatch(/YARD_ART_RUNS|lfs/);
      expect(f.fix).toContain("pnpm yard art check <its folder> --game stub");
    }
  });

  it("are a note before the style stage, whatever folder the environment names", async () => {
    process.env["YARD_ART_RUNS"] = "/nonexistent/art-runs";
    for (const stage of [null, "T2"]) {
      const v = await hue.run(NO_GAME, ctx(stage));
      expect([v.state, v.faults!.map((f) => `${f.code} ${f.row}`)]).toEqual(["undecided", [`${NOT_YET} null`]]);
    }
  });

  it("fail after the style stage: a game past it has skipped what it writes", async () => {
    const v = await hue.run(NO_GAME, ctx("G1"));
    expect([v.state, v.faults!.map((f) => f.code)]).toEqual(["fail", ["art.no-art-block"]]);
    expect(v.faults![0]!.fix).toBe("name the art run, the kept style, the references and the table in yard/games/stub/game.json's art, as the style stage's synthesis does");
  });
});
