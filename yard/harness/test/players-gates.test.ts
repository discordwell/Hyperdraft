// The players' gates (ask 11 of the referee's list; the HC check: A5 and F2 held only an advisory, and nothing read the
// job's result): `players.ladder` reads the ladder the getting-good stages' job wrote, `players.pilot` the pilot stage's
// runs. Each passes a sound result, fails one that is missing, halted or refused, and catches its plants.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Plant, Verdict } from "../checks/types.ts";
import ladder, { ladderFaults } from "../checks/players/ladder.check.ts";
import pilot from "../checks/players/pilot.check.ts";
import ladderInverted from "../plants/players/ladder-inverted.plant.ts";
import ladderRefused from "../plants/players/ladder-refused.plant.ts";
import pilotStalled from "../plants/players/pilot-stalled.plant.ts";
import { ladderOf, ladderResult, pilotResult, plantResult, SOUND_RUNGS } from "../plants/players/job-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { openHarness } from "../checks/registry.ts";
import { YARD } from "./toy.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-players-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();
const onPlant = async (check: typeof ladder, p: Plant) => {
  const made = await p.make(game, ctx);
  return check.run(made.game, made.ctx);
};

describe("players.ladder", () => {
  it("passes a sound ladder on the confirm seeds, at either getting-good stage", async () => {
    for (const stage of ["A5", "F2"]) {
      const v = await ladder.run(game, plantResult(ctx, `sound-${stage}`, stage, ladderResult("stub", stage, ladderOf(SOUND_RUNGS))));
      expect(codes(v), stage).toEqual([]);
      expect(v.state).toBe("pass");
      expect(v.evidence).toMatch(/reference 40% \[/);
    }
  });

  it("fails a missing result, a halted job and an unfinished one", async () => {
    expect(codes(await ladder.run(game, { ...ctx, stage: "A5", runs: join(root, "none") } as Ctx))).toEqual(["players.no-result"]);
    const halted = plantResult(ctx, "halted", "A5", { job: { stage: "A5", game: "stub", complete: false, done: 3, of: 10 }, halt: { reason: "disk-floor", message: "the disk is full" } });
    expect(codes(await ladder.run(game, halted))).toEqual(["players.halted"]);
    const short = plantResult(ctx, "short", "A5", { job: { stage: "A5", game: "stub", complete: false, done: 3, of: 10 } });
    expect(codes(await ladder.run(game, short))).toEqual(["players.unfinished"]);
  });

  it("fails a rung that did not play every seed, and a bill not on the confirm seeds", () => {
    const l = ladderOf(SOUND_RUNGS);
    const short = { ...l, rungs: l.rungs.map((r) => (r.rung === "greedy" ? { ...r, runs: r.runs - 50 } : r)) };
    expect(ladderFaults(short, l.rungs[0]!.runs, "f").map((f) => `${f.code} ${f.path}`)).toEqual(["players.seeds greedy"]);
    expect(ladderFaults(l, 40, "f").map((f) => f.code)).toContain("players.seeds");
  });

  // The HD check (2026-12-09): a ladder with two rungs missing, or the reference alone, passed.
  it("fails a ladder missing a rung of the whole ladder", () => {
    const l = ladderOf(SOUND_RUNGS.filter(([id]) => id !== "greedy" && id !== "rollouts"));
    expect(ladderFaults(l, l.rungs[0]!.runs, "f").map((f) => `${f.code} ${f.path}`)).toEqual(["players.rungs greedy", "players.rungs rollouts"]);
    const alone = ladderOf([["reference", 40]]);
    expect(ladderFaults(alone, alone.rungs[0]!.runs, "f").map((f) => f.code)).toEqual(["players.rungs", "players.rungs", "players.rungs", "players.rungs"]);
  });

  for (const [p, want] of [
    [ladderInverted, ["players.below"]],
    [ladderRefused, ["players.no-reference", "players.refused", "players.rungs"]],
  ] as const)
    it(`fails its plant ${p.id}`, async () => {
      const v = await onPlant(ladder, p);
      expect(v.state).toBe("fail");
      expect(codes(v)).toEqual(want);
    });
});

describe("players.pilot", () => {
  it("passes the pilot's sound runs, listing what the job refused for the seat to count", async () => {
    const v = await pilot.run(game, plantResult(ctx, "pilot-sound", "A2", pilotResult(game, "stub")));
    expect(codes(v)).toEqual([]);
    expect(v.evidence).toMatch(/not read here: the job refused each mechanic action's uses/);
  });

  // The HD check (2026-12-09): every refusal of the pilot's job was listed for the seat, so a job that refused half
  // its runs, or any part but the count by mechanic action, passed the gate.
  it("fails a refusal of any part but the count by mechanic action", async () => {
    const r = pilotResult(game, "stub");
    const lacks = [...(r.job!.lacks ?? []), { part: "half of the runs", tool: "more time" }];
    const v = await pilot.run(game, plantResult(ctx, "pilot-refused", "A2", { ...r, job: { ...r.job!, lacks } }));
    expect(codes(v)).toEqual(["players.refused"]);
    expect(v.faults![0]!.message).toMatch(/refused half of the runs/);
  });

  it("fails a missing result, and one that does not say how many runs never ended", async () => {
    expect(codes(await pilot.run(game, { ...ctx, runs: join(root, "none") } as Ctx))).toEqual(["players.no-result"]);
    const old = pilotResult(game, "stub");
    const { capped: _, ...measured } = old.measured as Record<string, unknown>;
    expect(codes(await pilot.run(game, plantResult(ctx, "pilot-old", "A2", { ...old, measured })))).toEqual(["players.no-runs"]);
  });

  it(`fails its plant ${pilotStalled.id}`, async () => {
    const v = await onPlant(pilot, pilotStalled);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["players.stalled", "players.unplayed"]);
  });
});

describe("in the registry", () => {
  it("registers both gates on their stages with their plants, refusing none", async () => {
    const { registry } = await openHarness(join(YARD, "harness"));
    expect(registry.refused.filter((r) => r.id.startsWith("players."))).toEqual([]);
    expect(registry.checks.get("players.ladder")?.stages).toEqual(["A5", "F2"]);
    expect(registry.checks.get("players.pilot")?.stages).toEqual(["A2"]);
    for (const id of ["players.ladder-inverted", "players.ladder-refused", "players.pilot-stalled"]) expect(registry.plants.has(id), id).toBe(true);
  });
});
