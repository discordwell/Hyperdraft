// fights.every-fight-ends reads the runs people and lookers played (harness unit HU-b; HT's "not built" 1). Regression:
// the third game's Cell Nine cannot end, and only the expert a looker walked meets it (run seed 1001515); the gate's own
// player dies a room before, so the gate passed it. Here the scaffold's cold open is planted so that it cannot end
// (fights.both-block), a looker's walk and a person's run log each meet it, the gate's own reading meets nothing, and
// the gate fails it naming the run.

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { FightEnds, TurnFence } from "../../packages/sim/src/index.ts";
import { harnessRecorder, makeBot, newStats, playMeasuredRun, readRecorded, writeRunLog } from "../../packages/sim/src/index.ts";
import type { Ctx, Game } from "../checks/types.ts";
import { judgeEnds, recordedArgs, recordedRuns, runNames } from "../checks/fights/every-fight-ends.check.ts";
import { bothBlock } from "../plants/fights/both-block.plant.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const root = mkdtempSync(join(tmpdir(), "yard-ends-recorded-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null, runs: join(root, "runs") };

const stuck = bothBlock(scaffold as unknown as Game);
/** The measuring player's fence, as a reading of the game's ordinary fights would give it (fights end by turn 7). */
const FENCE: TurnFence = { from: "ordinary", fights: 40, q1: 2, median: 3, q3: 4, far: 10, cap: 30 };
const GREEDY = { bot: "greedy" } as const;

/** A reading of the gate's own player that met no long fight. */
const own = (recorded: FightEnds["recorded"]): FightEnds => ({ tool: "fight-ends", game: "stub", arm: "a test", player: GREEDY, wider: GREEDY, width: 5, fights: 40, fence: FENCE, long: [], verdict: "ends", reasons: [], ...(recorded === undefined ? {} : { recorded }) });

describe("the runs people and lookers played, read for fights that cannot end", () => {
  it("fails a fight a looker's walk meets and the gate's own player never does, naming the walk", () => {
    const recorded = readRecorded(stuck, [{ kind: "walk", name: "the walk run-hard-1000003 (results/T5/r1/p0/looker-screen.md), by the expert", spec: GREEDY, seed: 1000003, difficulty: "hard" }], GREEDY, FENCE, 5, 30);
    expect(recorded.runs).toEqual([{ run: "the walk run-hard-1000003 (results/T5/r1/p0/looker-screen.md), by the expert", fights: 1 }]);
    expect(recorded.long).toHaveLength(1);
    expect(recorded.long[0]).toMatchObject({ fault: "game", fight: 0, player: { turns: 30 }, wider: { turns: 30 } });
    // Before: the gate read its own player's long fights alone, and passed.
    expect(judgeEnds(own(undefined)).faults).toEqual([]);
    const j = judgeEnds(own(recorded));
    expect(j.faults.map((f) => f.code)).toEqual(["fights.never-ends"]);
    expect(j.faults[0]!.message).toMatch(/^Scaffold First \(act 1, normal\), in the walk run-hard-1000003 .*, its fight 1: the run's own player played 30 turns, and it was still going; a player 5 times as wide played 30 turns, and it was still going\. Neither side can finish it/);
  });

  it("reads a person's run log by its own actions, and fails the fight it stops inside", () => {
    const bot = makeBot(stuck, GREEDY);
    const rec = harnessRecorder(stuck, 1000010, { difficulty: "hard" }, { kind: "human" }, { commit: null, runId: "r-00000000-0000-4000-8000-000000000001", playerId: "p-00000000-0000-4000-8000-000000000001" });
    playMeasuredRun(stuck, 1000010, bot, newStats(), { difficulty: "hard", cap: 20_000, tier0: "off", fightTurns: 30, onStep: rec.onStep });
    const lines = rec.finish();
    expect(lines).not.toBeNull();
    const file = writeRunLog(join(root, "logs"), lines!);
    const recorded = readRecorded(stuck, [{ kind: "log", file }], GREEDY, FENCE, 5, 30);
    expect(recorded.runs[0]).toMatchObject({ run: "the run r-00000000-0000-4000-8000-000000000001.jsonl", fights: 1 });
    expect(recorded.long.map((l) => l.fault)).toEqual(["game"]);
    expect(judgeEnds(own(recorded)).faults[0]!.message).toMatch(/in the run r-00000000-0000-4000-8000-000000000001\.jsonl, its fight 1/);
  });

  it("finds the game's run logs and the walks its lookers name, each once", () => {
    const logs = join(root, "playtests", "runlogs");
    mkdirSync(logs, { recursive: true });
    writeFileSync(join(logs, "mine.jsonl"), `${JSON.stringify({ t: "head", game: scaffold.content.name })}\n`);
    writeFileSync(join(logs, "other.jsonl"), `${JSON.stringify({ t: "head", game: "another game" })}\n`);
    const results = join(root, "runs", "stub", "results", "T5", "r3", "p0");
    mkdirSync(results, { recursive: true });
    writeFileSync(join(results, "looker-screen.md"), "Again: `runs/run-hard-1001515.txt` line 797, and `runs/run-hard-1001515.txt` line 2769; `runs/run-regular-1001557.txt`.\n");
    const runs = recordedRuns(scaffold as unknown as Game, ctx, GREEDY);
    expect(runs.map((r) => (r.kind === "log" ? r.file.split("/").at(-1) : `${r.difficulty} ${r.seed}`))).toEqual(["mine.jsonl", "hard 1001515", "regular 1001557"]);
  });

  // Regression (beast T5 round 9, 2026-12-15): the gate's measures job passed sim:ends no list of these runs, so the
  // gate held its reading as stale and the run halted. The job's chunk now names the very runs the gate finds.
  it("gives the measures job's chunk the same runs the gate finds, listed beside the reading", () => {
    const reading = join(root, "runs", "stub", "lab", "fight-ends.json");
    const args = recordedArgs(scaffold.content.name, "stub", root, reading, GREEDY);
    expect(args).toEqual(["--recorded", join(root, "runs", "stub", "lab", "fight-ends-recorded.json")]);
    const listed = JSON.parse(readFileSync(args[1]!, "utf8")) as Parameters<typeof runNames>[0];
    expect(listed).toHaveLength(3);
    expect(runNames(listed)).toEqual(runNames(recordedRuns(scaffold as unknown as Game, ctx, GREEDY)));
  });
});
