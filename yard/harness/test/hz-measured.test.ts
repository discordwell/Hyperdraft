// A stage's long measures on its row (brief 5.46, LN377 and LN378; harness unit HZ): the round of its full measure, how
// each round's measures job is asked, and what the measures said they made again.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { gateJobSpec } from "../jobs/gate.ts";
import { gateJobFolder, gateJobPlanFile, planJob } from "../run/job-start.ts";
import { asking, fullRound, measuredLines, recordRead, toldOf } from "../run/measured.ts";
import { Tx, initState } from "../run/state.ts";

const root = mkdtempSync(join(tmpdir(), "yard-measured-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-14T00:00:00.000Z" };

/** A measures job of `round` in the run folder `dir`: its plan and spec, asked `--full` or not, and its result when `done`. */
function job(dir: string, id: string, round: number, full: boolean, done: boolean): void {
  const folder = gateJobFolder(dir, id, round);
  const key = `${round}`.padStart(12, "a");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, `${key}.spec.json`), JSON.stringify({ chunks: [{ id: "census", lab: "census", cmd: ["node", "census.ts", ...(full ? ["--full"] : [])] }] }));
  planJob(gateJobPlanFile(dir, id, round), { stage: id, round, part: -1, cwd: folder, argv: ["node"], out: join(folder, `${key}.json`), log: join(folder, `${key}.log`) });
  if (done) writeFileSync(join(folder, `${key}.json`), "{}");
}

describe("how a round's measures job is asked", () => {
  it("in full at a stage's first measure, changed only after it, and as its own job was asked within a round", () => {
    const dir = join(root, "asked");
    const st = (round: number) => ({ round, measured: null });
    expect(asking(dir, "T5", st(1))).toEqual({ flag: true, asked: "full" });
    // A job started before `--full` existed, finished at round 1: read on its tree, and counted as the full measure.
    job(dir, "T5", 1, false, true);
    expect(asking(dir, "T5", st(1))).toEqual({ flag: false, asked: "full" });
    expect(fullRound(dir, "T5", st(2))).toBe(1);
    expect(asking(dir, "T5", st(2))).toEqual({ flag: false, asked: "changed" });
    // The row's own record wins over the folders.
    expect(fullRound(dir, "T5", { round: 9, measured: { full: 4, reads: [] } })).toBe(4);
    // A round whose job was asked in full keeps its flag while it runs again.
    job(dir, "A3", 1, true, false);
    expect(asking(dir, "A3", st(1))).toEqual({ flag: true, asked: "full" });
  });

  it("reads what each measure said it made again, and a result that says nothing as not marked, never fresh", () => {
    const dir = join(root, "told");
    mkdirSync(join(dir, "lab"), { recursive: true });
    writeFileSync(join(dir, "lab", "census.json"), JSON.stringify({ making: { version: 1, mode: "changed", whyAll: null, made: ["arm:drive-home", "arm:pick"], stood: [{ id: "arm:base", on: "abc", at: "2026-12-14" }], sample: null, lines: ["2 arms made again, 1 stood"] } }));
    writeFileSync(join(dir, "lab", "growth.json"), JSON.stringify({ tool: "discover:growth" }));
    job(dir, "T5", 1, true, true);
    job(dir, "T5", 2, false, true);
    const spec = { chunks: [{ id: "census", lab: "census" }, { id: "growth", lab: "growth" }] };
    writeFileSync(join(gateJobFolder(dir, "T5", 2), `${"2".padStart(12, "a")}.spec.json`), JSON.stringify(spec));
    expect(toldOf(dir, spec)).toEqual([
      { lab: "census", mode: "changed", made: 2, stood: 1, why: "2 arms made again, 1 stood" },
      { lab: "growth", mode: "unsaid", made: 0, stood: 0, why: "made before measures said what they made again: its readings are not marked" },
    ]);
    const s = initState(run, run.created);
    const t = new Tx("2026-12-14T01:00:00.000Z");
    recordRead(dir, s, t, "T5", 2);
    recordRead(dir, s, t, "T5", 2);
    expect(s.stages["T5"]!.measured?.reads.length).toBe(1);
    expect(t.rows.map((r) => r.key)).toEqual(["measured|T5|r2|census", "measured|T5|r2|growth"]);
    expect(measuredLines(s)).toEqual(["- T5 measured round 2 changed only (census: 2 made, 1 stood; growth: not said)"]);
  });
});

describe("the measures job's spec", () => {
  it("asks each measure `--full` at the first full measure and none after", () => {
    const runs = join(root, "spec-runs");
    const cmds = (full: boolean) => (gateJobSpec("stub", runs, "T5", ["census", "strength", "player-cause", "fight-ends"], full)!["chunks"] as { id: string; cmd: string[] }[]).map((c) => [c.id, c.cmd.includes("--full")] as const);
    const full = cmds(true);
    expect(full.filter(([id]) => id === "census" || id === "strength")).toEqual([["census", true], ["strength", true]]);
    // sim:cause and sim:ends take `--full` too (builder B), so their reading says it was made in full.
    expect(full.filter(([id]) => id === "player-cause" || id === "fight-ends").every(([, f]) => f)).toBe(true);
    expect(cmds(false).every(([, f]) => !f)).toBe(true);
  });
});
