// A lane takes the trunk between rounds, not between two starts of one gate's measures (harness unit ID, item 6; the IB
// check's item 5). A gate's measures job that ends with no result is started again; before, the lane took the trunk
// first, so the second start played under the key of another tree and every chunk the first start kept went cold (the
// census's key reads the code its runs load: a merge that touched it sent delve's 1,799 cached rows cold). Through real
// lanes on the dry run's scratch repository, with a stand-in measure that ends with no result once the test lets it:
// - the gate's first start takes the trunk as before;
// - the trunk moves, the measure ends with no result, and the next advance starts it again without taking the trunk.

import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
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

/** A stand-in measure that waits for a file beside its marker, then ends with no result (exit 1). Ends itself once its run's folder is gone. */
const STANDIN = `import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [, , mark] = process.argv.slice(2);
mkdirSync(dirname(mark), { recursive: true });
writeFileSync(mark, String(process.pid));
const t = setInterval(() => { if (!existsSync(dirname(mark))) process.exit(0); if (!existsSync(mark + ".go")) return; clearInterval(t); process.exit(1); }, 100);
`;

function plantMeasure(run: DryRun): string {
  const standin = join(run.root, "standin-measure.mjs");
  writeFileSync(standin, STANDIN);
  const mark = join(run.dir, "lab", "standin.mark");
  const spec = { what: "the gate's measures: a stand-in", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, standin, "{out}", "--mark", mark] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 };
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, `console.log(${JSON.stringify(JSON.stringify({ stamp: "0123456789ab", spec }))});\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in gate measures job"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  return mark;
}

const until = async (cond: () => boolean, ms = 60_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

const measuresRows = (j: readonly JournalRow[]) => j.filter((r) => r.event === "gate" && String(r.key).startsWith("measures|T5|r1|"));
const trunkRows = (j: readonly JournalRow[]) => j.filter((r) => r.event === "trunk" && String(r.key).startsWith("trunk|T5|r1|"));
const headOf = (run: DryRun): string => git(join(whereStage({ repo: run.lanes.repo, game: "probe", stage: "T5" })), ["rev-parse", "HEAD"]).trim();

describe("the trunk between two starts of one gate's measures", () => {
  it("is not taken: the measure starts again on the tree its first start played", async () => {
    const run = new DryRun({ name: "T5's measure ends with no result while the trunk moves", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T5" }] });
    made.push(run);
    const mark = plantMeasure(run);
    const s = run.state();
    for (const id of ["T0", "T1", "T2", "T6", "T3", "T4"]) Object.assign(s.stages[id]!, { status: "done", outcome: "passed", started: run.now() });
    Object.assign(s.stages["T5"]!, { status: "gating", part: 1, started: run.now() });
    writeState(run.dir, s);
    const r = startStage({ repo: run.lanes.repo, game: "probe", stage: "T5", now: run.now() });
    expect(r.ok, JSON.stringify(r.faults)).toBe(true);
    for (let p = 0; p < 2; p++) workInLane(run.lanes.repo, "probe", "T5", 1, p);

    // The gate starts its measures as a job.
    await run.advance();
    expect(run.state().stages["T5"]!.hold).toBe(MEASURES_HOLD);
    expect(measuresRows(run.journal())).toHaveLength(1);
    const head = headOf(run);
    const plan = readJobPlan(gateJobPlanFile(run.dir, "T5", 1))!;

    // The trunk moves (a harness file, not a run's record), and the measure ends with no result.
    writeFileSync(join(run.lanes.repo, "yard", "harness", "trunk-moved.txt"), "the trunk moved\n");
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "the harness: the trunk moves"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);
    await until(() => existsSync(mark));
    writeFileSync(`${mark}.go`, "");
    await until(() => !jobAlive(plan));
    rmSync(`${mark}.go`);

    // The next advance starts the measure again, on the lane as it was: no trunk taken at the gate.
    await run.advance();
    expect(measuresRows(run.journal())).toHaveLength(2);
    expect(run.state().stages["T5"]!.hold).toBe(MEASURES_HOLD);
    expect(trunkRows(run.journal()).filter((x) => String(x.key).endsWith("|gate"))).toEqual([]);
    expect(headOf(run)).toBe(head);
  });
});
