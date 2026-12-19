// A regate after a stuck measure is mended starts the measure again (harness unit ID, item 5; found by unit IC). A stage
// held at its gate because its measures job stopped on a stuck chunk is read again by the session's regate once the
// measure is mended. Before, the regate read the job's old stopped progress and held the stage again at once, with no
// job started: the mend was never measured. Through real lanes on the dry run's scratch repository, with a stand-in
// measure that stops on a stuck chunk as the lab tools do (as harness/test/lanes-run/ic-alone.test.ts does):
// - the measure stops: the stage holds at its gate;
// - the regate starts the job again, and the stage waits on it;
// - a start since the regate that stops on its stuck chunk holds the stage again.

import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import { startStage } from "../../run/stage.ts";
import { MEASURES_HOLD, STUCK_HOLD, writeState } from "../../run/state.ts";
import { DryRun } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";
import { workInLane } from "./repo.ts";

const made: DryRun[] = [];
afterAll(() => {
  for (const r of made) {
    const plan = readJobPlan(gateJobPlanFile(r.dir, "T5", 1));
    if (plan?.pid !== undefined && jobAlive(plan)) process.kill(plan.pid);
    r.remove();
  }
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

/** A stand-in lab tool: writes a lab tool's progress file, and stops on a stuck chunk once a file beside it says so. */
const STANDIN = `import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [, , prog] = process.argv.slice(2);
mkdirSync(dirname(prog), { recursive: true });
const now = () => new Date().toISOString();
const chunk = { key: "growth:a:30-39", arm: "with Temper", seeds: [30, 39] };
const base = { version: 1, tool: "discover:growth", game: "probe", pid: process.pid, started: now(), total: 4, cached: 0, fence: null, fenceWhy: "3 of 10 chunks played", stuck: [], stopped: null, error: null };
const put = (p) => { writeFileSync(prog + ".tmp", JSON.stringify({ ...base, updated: now(), ...p })); renameSync(prog + ".tmp", prog); };
put({ state: "running", done: 3, running: [{ ...chunk, started: now(), seconds: 0 }] });
const fence = { basis: 10, q1: 30, q3: 40, iqr: 10, stuck: 70, stop: 140 };
const t = setInterval(() => { if (!existsSync(dirname(prog))) process.exit(0); if (!existsSync(prog + ".go")) return; clearInterval(t); put({ state: "stopped", done: 3, fence, fenceWhy: null, running: [], stopped: { fault: "lab.chunk-stuck", ...chunk, seconds: 150, replay: "pnpm discover:chunks one --game probe --key growth:a:30-39" } }); process.exit(4); }, 100);
`;

function plantStuckMeasure(run: DryRun): string {
  const standin = join(run.root, "standin-growth.mjs");
  writeFileSync(standin, STANDIN);
  const prog = join(run.dir, "lab", "growth.progress.json");
  const spec = { what: "the gate's measures: growth", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, standin, "{out}", "--progress", prog] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 };
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, `console.log(${JSON.stringify(JSON.stringify({ stamp: "0123456789ab", spec }))});\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in gate measures job"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  return prog;
}

const until = async (cond: () => boolean, ms = 60_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

const measuresRows = (j: readonly JournalRow[]) => j.filter((r) => r.event === "gate" && String(r.key).startsWith("measures|T5|r1|"));

describe("a regate after a stuck measure is mended", () => {
  it("starts the measure again, and a start since the regate that sticks holds the stage again", async () => {
    const run = new DryRun({ name: "T5's measure stuck, then mended", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T5" }] });
    made.push(run);
    const prog = plantStuckMeasure(run);
    const s = run.state();
    for (const id of ["T0", "T1", "T2", "T6", "T3", "T4"]) Object.assign(s.stages[id]!, { status: "done", outcome: "passed", started: run.now() });
    Object.assign(s.stages["T5"]!, { status: "gating", part: 1, started: run.now() });
    writeState(run.dir, s);
    const r = startStage({ repo: run.lanes.repo, game: "probe", stage: "T5", now: run.now() });
    expect(r.ok, JSON.stringify(r.faults)).toBe(true);
    for (let p = 0; p < 2; p++) workInLane(run.lanes.repo, "probe", "T5", 1, p);

    // The gate starts its measures as a job, which stops on its stuck chunk: the stage holds at its gate.
    await run.advance();
    expect(run.state().stages["T5"]!.hold).toBe(MEASURES_HOLD);
    const plan = readJobPlan(gateJobPlanFile(run.dir, "T5", 1))!;
    await until(() => existsSync(prog));
    writeFileSync(`${prog}.go`, "");
    await until(() => !jobAlive(plan));
    await run.advance();
    expect(run.state().stages["T5"]!.hold).toBe(STUCK_HOLD);
    expect(measuresRows(run.journal())).toHaveLength(1);

    // The measure is mended (the stand-in no longer stops), and the session regates: the job starts again.
    rmSync(`${prog}.go`);
    const regated = await run.advance({ regate: { stage: "T5", why: "the stuck chunk's player mended" } });
    expect(regated.lines.join("\n")).not.toMatch(/T5 holds at its gate/);
    expect(measuresRows(run.journal())).toHaveLength(2);
    expect(run.state().stages["T5"]!.hold).toBe(MEASURES_HOLD);
    const again = readJobPlan(gateJobPlanFile(run.dir, "T5", 1))!;
    expect(again.pid).not.toBe(plan.pid);

    // That start sticks too: read on its own progress, the stage holds again, and no third start is made.
    await until(() => existsSync(prog) && jobAlive(again));
    writeFileSync(`${prog}.go`, "");
    await until(() => !jobAlive(again));
    await run.advance();
    expect(run.state().stages["T5"]!.hold).toBe(STUCK_HOLD);
    expect(measuresRows(run.journal())).toHaveLength(2);
  });
});
