// A regate once a gate's measures job has ended starts the job again on the trunk's code. The fifth game's T5 gate,
// 2026-12-16: its measures job was placed on a machine slowed from outside and stopped at its wall budget; the mend was on
// the trunk, but the stage waited on its measures (MEASURES_HOLD), which a regate refused ("T5 is gating at round 2; a
// regate reads again the round a failed gate closed"), and a plain advance starts the job again on the lane's own tree,
// which keeps the unmended code between two starts. Through real lanes on the dry run's scratch repository:
// - while the job's process lives, a regate is refused and names the job;
// - once it has ended with no result, a regate takes the trunk into the lane and starts the job again there.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import { startStage, whereStage } from "../../run/stage.ts";
import { MEASURES_HOLD, writeState } from "../../run/state.ts";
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

const measuresRows = (j: readonly JournalRow[]) => j.filter((r) => r.event === "gate" && String(r.key).startsWith("measures|T5|r1|")).map((r) => String(r.key));

describe("a regate once a gate's measures job has ended", () => {
  it("is refused while the job lives, and then takes the trunk and starts the job again", async () => {
    const run = new DryRun({ name: "T5's measures job ended, the mend on the trunk", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T5" }] });
    made.push(run);
    const prog = plantStuckMeasure(run);
    const s = run.state();
    for (const id of ["T0", "T1", "T2", "T6", "T3", "T4"]) Object.assign(s.stages[id]!, { status: "done", outcome: "passed", started: run.now() });
    Object.assign(s.stages["T5"]!, { status: "gating", part: 1, started: run.now() });
    writeState(run.dir, s);
    const r = startStage({ repo: run.lanes.repo, game: "probe", stage: "T5", now: run.now() });
    expect(r.ok, JSON.stringify(r.faults)).toBe(true);
    for (let p = 0; p < 2; p++) workInLane(run.lanes.repo, "probe", "T5", 1, p);

    // The gate starts its measures as a job in the lane.
    await run.advance();
    expect(run.state().stages["T5"]!.hold).toBe(MEASURES_HOLD);
    const first = readJobPlan(gateJobPlanFile(run.dir, "T5", 1))!;
    await until(() => existsSync(prog));
    const lane = whereStage({ repo: run.lanes.repo, game: "probe", stage: "T5" });
    const head = git(lane, ["rev-parse", "HEAD"]);

    // The mend lands on the trunk (its gate job names the measures by another stamp, as mended code does).
    const gate = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
    writeFileSync(gate, readFileSync(gate, "utf8").replace("0123456789ab", "ba9876543210"));
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "the trunk: the measure's job mended"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);

    // While the job lives nothing moves under it: the regate is refused, and says what it waits on.
    await expect(run.advance({ regate: { stage: "T5", why: "the job's place mended" } })).rejects.toThrow(/--regate T5: its gate's measures are being made by a job \(process \d+\)/);
    expect(git(lane, ["rev-parse", "HEAD"])).toBe(head);
    expect(jobAlive(first)).toBe(true);

    // The job ends with no result (as one stopped at its wall budget does). The session regates: the lane takes the
    // trunk, and the job starts again there, under the trunk's key.
    process.kill(first.pid!);
    await until(() => !jobAlive(first));
    expect(existsSync(first.out)).toBe(false);
    const regated = await run.advance({ regate: { stage: "T5", why: "the job's place mended" } });
    expect(regated.lines.join("\n")).toMatch(/regated T5: round 1's gate is read again/);
    expect(git(lane, ["rev-parse", "HEAD"])).not.toBe(head);
    expect(readFileSync(join(lane, "yard", "harness", "jobs", "gate.ts"), "utf8")).toContain("ba9876543210");
    const rows = measuresRows(run.journal());
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain("0123456789ab");
    expect(rows[1]).toContain("ba9876543210");
    expect(run.state().stages["T5"]!.hold).toBe(MEASURES_HOLD);
    const again = readJobPlan(gateJobPlanFile(run.dir, "T5", 1))!;
    expect(again.pid).not.toBe(first.pid);
    expect(jobAlive(again)).toBe(true);
    // The stand-in ends by its own word, so nothing writes under the scratch folder as it is removed.
    await until(() => existsSync(prog));
    writeFileSync(`${prog}.go`, "");
    await until(() => !jobAlive(again));
  });
});
