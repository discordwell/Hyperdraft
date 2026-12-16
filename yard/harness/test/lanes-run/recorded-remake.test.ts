// A finished gate job whose reading of fights that cannot end lacks the runs people and lookers played makes that one
// reading again. Regression (the Beast's T5 round 9, 2026-12-15): the job's chunk listed no such run, the gate held its
// reading as stale ("did not read the 4 runs people and lookers played"), and since the job had ended and its stamp
// stood, advance started nothing and halted the run; reading the gate again by hand halted it again. Here the job's
// first reading names no run while a looker's report names a walk: advance removes that chunk and the job's result,
// starts the job once more, keeps the other chunk, and the gate is read when the reading names the walk.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { recordedRunsIn, runNames } from "../../checks/fights/every-fight-ends.check.ts";
import { gateJobFolder, gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import type { JournalRow } from "../../run/journal.ts";
import { NO_INLINE_MEASURE } from "../../run/verdict.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  for (const r of made) {
    const plan = readJobPlan(gateJobPlanFile(r.dir, "T1", 1));
    if (plan?.pid !== undefined && jobAlive(plan)) process.kill(plan.pid);
    r.remove();
  }
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

/** The reading's chunk: it names the recorded runs only once a file says the chunk is mended; each run is counted. */
const ENDS = `import { appendFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [out, reading, mended, names] = process.argv.slice(2);
mkdirSync(dirname(reading), { recursive: true });
appendFileSync(reading + ".count", "x");
const runs = existsSync(mended) ? JSON.parse(names).map((run) => ({ run, fights: 1 })) : [];
writeFileSync(reading, JSON.stringify({ tool: "fight-ends", game: "probe", long: [], verdict: "ends", ...(runs.length > 0 ? { recorded: { runs, long: [] } } : {}) }));
writeFileSync(out, JSON.stringify({ tool: "fight-ends" }));
`;
/** Another measure of the same job, counted each time it is made. */
const OTHER = `import { appendFileSync, writeFileSync } from "node:fs";
const [out, count] = process.argv.slice(2);
appendFileSync(count, "x");
writeFileSync(out, JSON.stringify({ tool: "another measure" }));
`;

const until = async (cond: () => boolean, ms = 60_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

describe("a finished gate job whose reading of fights that cannot end lacks the runs played", () => {
  it("makes that one reading again, keeps its other measure, and the gate is then read", async () => {
    const run = new DryRun({ name: "a reading of fights behind the runs played", stops: [], verdicts: { "balance.growth-pays": { "*": { state: "pass", env: { [NO_INLINE_MEASURE]: "1" } } } }, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    // A looker's report names a walk, as a stage's results do.
    const results = join(run.dir, "results", "T0", "r1", "p0");
    mkdirSync(results, { recursive: true });
    writeFileSync(join(results, "looker-screen.md"), "The fight never ends: `runs/run-hard-1000003.txt` line 40.\n");
    const names = runNames(recordedRunsIn(new Set(["probe"]), join(run.lanes.repo, "yard"), run.dir, { bot: "greedy" }));
    expect(names).toHaveLength(1);
    const reading = join(run.dir, "lab", "fight-ends.json");
    const mended = join(run.root, "mended");
    const count = join(run.root, "other.count");
    writeFileSync(join(run.root, "ends.mjs"), ENDS);
    writeFileSync(join(run.root, "other.mjs"), OTHER);
    const spec = {
      what: "the gate's measures: fights that cannot end, and another",
      fixed: 2,
      of: "the measures the gate's checks read",
      arms: 1,
      chunks: [
        { id: "other", cmd: [process.execPath, join(run.root, "other.mjs"), "{out}", count] },
        { id: "fight-ends", cmd: [process.execPath, join(run.root, "ends.mjs"), "{out}", reading, mended, JSON.stringify(names)] },
      ],
      chunkThreadSeconds: 1,
      workers: 1,
      wallBudget: 60,
    };
    const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, `console.log(${JSON.stringify(JSON.stringify({ stamp: "feedfacecafe", spec }))});\n`);
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "the harness: a gate job with a reading of fights that cannot end"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);

    const rowsOf = (prefix: string) => ofKind(run.journal(), "gate").filter((r) => String(r.key).startsWith(prefix));
    const starts = () => rowsOf("measures|T1|r1|feedfacecafe|");
    const remakes = () => rowsOf("measures-recorded|T1|r1|feedfacecafe|");
    const cells = () => ofKind(run.journal(), "cell").filter((r) => r.stage === "T1");
    const ended = async (): Promise<void> => {
      const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
      await until(() => !jobAlive(plan));
    };
    const out = join(gateJobFolder(run.dir, "T1", 1), "feedfacecafe.json");

    await drive(run, () => undefined, () => starts().length > 0);
    await ended();
    expect(existsSync(out)).toBe(true);
    expect(readFileSync(`${reading}.count`, "utf8")).toBe("x");
    // The job ended with a reading that names no run: no check is read, and the job is started for that reading alone.
    writeFileSync(mended, "");
    await run.advance();
    expect(remakes()).toHaveLength(1);
    expect(starts()).toHaveLength(2);
    expect(cells()).toEqual([]);
    expect(run.state().halt ?? null).toBeNull();
    await ended();
    expect(readFileSync(`${reading}.count`, "utf8")).toBe("xx");
    expect(readFileSync(count, "utf8")).toBe("x");
    // The reading names the walk now: the gate is read, and nothing is made again.
    await run.advance();
    expect(remakes()).toHaveLength(1);
    expect(starts()).toHaveLength(2);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round, t1.hold]).toEqual(["done", "passed", 1, null]);
    expect(cells().filter((r) => r["check"] === "balance.growth-pays").map((r) => r["state"])).toEqual(["pass"]);
  }, 600_000);
});
