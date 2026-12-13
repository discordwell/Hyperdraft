// A gate's long measures run as a job, and say where they are (harness unit HW, gap 2). The second game's A3 gate stood
// nine hours on 2026-12-13: a gate check made its growth measure in line, inside `pnpm yard advance`, its last chunk
// held five hours in one decision of the measuring player, and nothing told the session. Now advance starts the
// measures a stage's gate reads as a job in its lane and returns at once, saying what it waits on; STATUS.md, `yard
// status` and `yard wait` say where each measure stands; a chunk a tool names stuck ends the wait with the command that
// plays it alone; and a measure stopped past its hard bound halts the run naming that chunk, with no round spent. On a
// scratch repository with a bare remote, the dry run's stub session, the real `yard job`, and a stand-in measure that
// writes the progress file the lab tools write (run/progress.ts).

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { measuresOf } from "../../cmd/status.ts";
import { waitForJob } from "../../cmd/wait.ts";
import { gateJobPlanFile, jobAlive, readJobPlan } from "../../run/job-start.ts";
import type { JournalRow } from "../../run/journal.ts";
import { MEASURES_HOLD, STUCK_HOLD } from "../../run/state.ts";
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
const REPLAY = "pnpm discover:chunks one --game probe --key growth:a:30-39";

/** A stand-in lab tool: writes the progress file a lab tool writes, then finishes, or names a chunk stuck and stops. */
const STANDIN = `import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [out, , prog, mode] = process.argv.slice(2);
mkdirSync(dirname(prog), { recursive: true });
const now = () => new Date().toISOString();
const chunk = { key: "growth:a:30-39", arm: "with Temper", seeds: [30, 39] };
const base = { version: 1, tool: "discover:growth", game: "probe", pid: process.pid, started: now(), total: 4, cached: 0, fence: null, fenceWhy: "3 of 10 chunks played", stuck: [], stopped: null, error: null };
const put = (p) => { writeFileSync(prog + ".tmp", JSON.stringify({ ...base, updated: now(), ...p })); renameSync(prog + ".tmp", prog); };
put({ state: "running", done: 3, running: [{ ...chunk, started: now(), seconds: 0 }] });
const fence = { basis: 10, q1: 30, q3: 40, iqr: 10, stuck: 70, stop: 140 };
if (mode === "stuck") {
  setTimeout(() => put({ state: "running", done: 3, fence, fenceWhy: null, running: [{ ...chunk, started: now(), seconds: 90 }], stuck: [{ ...chunk, seconds: 90, replay: ${JSON.stringify(REPLAY)} }] }), 2500);
  setTimeout(() => { put({ state: "stopped", done: 3, fence, fenceWhy: null, running: [], stopped: { fault: "lab.chunk-stuck", ...chunk, seconds: 150, replay: ${JSON.stringify(REPLAY)} } }); process.exit(4); }, 6000);
} else setTimeout(() => { put({ state: "done", done: 4, running: [] }); writeFileSync(out, JSON.stringify({ tool: "discover:growth" })); }, 3000);
`;

/** The trunk's gate-measures spec maker replaced by one that runs the stand-in, as harness/jobs/gate.ts would run growth.ts. */
function plantMeasures(run: DryRun, mode: "done" | "stuck"): string {
  const standin = join(run.root, "standin-growth.mjs");
  writeFileSync(standin, STANDIN);
  const prog = join(run.dir, "lab", "growth.progress.json");
  const spec = { what: "the gate's measures: growth", fixed: 1, of: "the measures the gate's checks read", arms: 1, chunks: [{ id: "growth", cmd: [process.execPath, standin, "{out}", "--progress", prog, mode] }], chunkThreadSeconds: 1, workers: 1, wallBudget: 600 };
  const file = join(run.lanes.repo, "yard", "harness", "jobs", "gate.ts");
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, `console.log(${JSON.stringify(JSON.stringify(spec))});\n`);
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", "the harness: a stand-in gate measures job"]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
  return prog;
}

const until = async (cond: () => boolean, ms = 30_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 200));
  }
};

describe("a gate whose checks read a long measure", () => {
  it("starts it as a job and returns at once, says where it stands, and gates once the job's process is gone", async () => {
    const run = new DryRun({ name: "a gate's measures", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    plantMeasures(run, "done");
    const t0 = Date.now();
    const out = await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|")));
    expect(Date.now() - t0).toBeLessThan(120_000);
    const st = run.state().stages["T1"]!;
    expect([st.status, st.hold, st.round]).toEqual(["gating", MEASURES_HOLD, 1]);
    expect(out.lines.join("\n")).toMatch(/T1's gate waits on its measures, made by a job in its lane \(process \d+, since .*\); its checks run at the first advance after it ends\. Run `pnpm yard wait --game probe` in the background/);
    // No check has run: the gate row is the measures', and no verdict was read.
    expect(ofKind(run.journal(), "cell").some((r) => r.stage === "T1")).toBe(false);
    // Advanced while it runs: nothing moves, and STATUS.md says where the measure stands.
    await until(() => measuresOf(run.dir).join("\n").includes("3 of 4 chunks"));
    await run.advance();
    expect(run.state().stages["T1"]!.hold).toBe(MEASURES_HOLD);
    const status = readFileSync(join(run.dir, "STATUS.md"), "utf8");
    expect(status).toContain("## Measures running");
    expect(status).toMatch(/- T1's gate's measures \(round 1\) \(process \d+/);
    expect(measuresOf(run.dir).join("\n")).toMatch(/discover:growth: 3 of 4 chunks done; oldest running growth:a:30-39 \(with Temper, seeds 30 to 39\) for/);

    const waited = await waitForJob({ dir: run.dir, game: "probe", poll: 200 });
    expect(waited.code).toBe(0);
    expect(waited.lines[0]).toMatch(/^T1's gate's measures \(round 1, process \d+\) has exited with its result written$/);
    const done = await run.advance();
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round, t1.hold]).toEqual(["done", "passed", 1, null]);
    expect(ofKind(run.journal(), "cell").filter((r) => r.stage === "T1" && r["check"] === "balance.growth-pays").map((r) => r["state"])).toEqual(["pass"]);
    expect(done.lines.join("\n")).not.toContain("waits on its measures");
  });

  it("names a chunk stuck to the waiting session with the command that plays it alone, and at the hard bound halts the run with no round", async () => {
    const run = new DryRun({ name: "a gate's measure stuck", stops: [], verdicts: {}, work: {} }, [], { checks: [{ id: "balance.growth-pays", cls: "band", stage: "T1" }] });
    made.push(run);
    plantMeasures(run, "stuck");
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1" && String(r.key).startsWith("measures|T1|r1|")));
    const waited = await waitForJob({ dir: run.dir, game: "probe", poll: 200 });
    expect(waited.code).toBe(3);
    expect(waited.lines.join("\n")).toContain(`STUCK: chunk growth:a:30-39 (with Temper, seeds 30 to 39) running`);
    expect(waited.lines.join("\n")).toContain(`it plays alone with: ${REPLAY}`);

    const plan = readJobPlan(gateJobPlanFile(run.dir, "T1", 1))!;
    await until(() => !jobAlive(plan));
    const halted = await run.advance();
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", STUCK_HOLD, 1, 0]);
    expect(run.state().halt?.message).toContain(`STOPPED (lab.chunk-stuck): chunk growth:a:30-39 (with Temper, seeds 30 to 39) ran`);
    expect(run.state().halt?.message).toContain(`It plays alone with: ${REPLAY}`);
    expect(run.journal().some((r) => r.key === "round|T1|r2")).toBe(false);
    expect(halted.lines.join("\n")).toContain("pnpm yard advance --game probe --regate T1");
  });
});
