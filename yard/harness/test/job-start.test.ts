// Who waits for a job (delve's ask T6-job-launcher, 2026-12-10): the runner starts a job part itself and reads its
// result only once its process is gone. Before, the session ran the job in the background and recorded it at once; the
// job wrote its result while its launcher was still open, the stage was gated, and its end refused the lane for a
// process left in it (L83), a round spent on nothing. A stand-in job here: a node script that writes its result and
// lingers, in a scratch lane. No real job runs.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { forgetJob, jobAlive, jobHaltOf, jobStanding, planJob, readJobPlan, startJob, waitGone } from "../run/job-start.ts";
import { processesUnder } from "../run/procs.ts";

const root = mkdtempSync(join(tmpdir(), "yard-ho-job-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

/** A stand-in job in a lane of its own: it waits `before` ms, writes its result unless `writes` is false, then lingers `after` ms. */
function standIn(name: string, o: { before: number; after: number; writes?: boolean }): { readonly file: string; readonly lane: string; readonly out: string } {
  const lane = join(root, name, "lane", "yard");
  const run = join(root, name, "run");
  mkdirSync(lane, { recursive: true });
  mkdirSync(run, { recursive: true });
  const script = join(lane, "job.mjs");
  const out = join(run, "p0.json");
  writeFileSync(script, `import { writeFileSync } from "node:fs";\nconst [out] = process.argv.slice(2);\nsetTimeout(() => { ${o.writes === false ? "" : 'writeFileSync(out, "{}");'} setTimeout(() => {}, ${o.after}); }, ${o.before});\n`);
  const file = join(run, "p0.job.json");
  planJob(file, { stage: "T5", round: 1, part: 0, cwd: lane, argv: [script, out], out, log: join(run, "p0.job.log") });
  return { file, lane: join(root, name, "lane"), out };
}

const until = async (cond: () => boolean, ms = 10_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 50));
  }
};

describe("a job the runner starts", () => {
  it("is read only once its process is gone, when nothing of it is left in the lane", async () => {
    const j = standIn("finishing", { before: 100, after: 1500 });
    const since = Date.now();
    const plan = startJob(j.file, "2026-12-10T00:00:00.000Z")!;
    expect(plan.pid).toBeGreaterThan(1);
    expect(readJobPlan(j.file)!.pid).toBe(plan.pid);
    await until(() => jobStanding(readJobPlan(j.file), existsSync(j.out)) === "finishing");
    // The result is written and the job still runs in the lane: read now, the stage's end would refuse it (L83).
    expect(processesUnder([j.lane], [], since).map((p) => p.pid)).toContain(plan.pid);
    expect(await waitGone(plan, 10_000)).toBe(true);
    expect(jobStanding(readJobPlan(j.file), true)).toBe("done");
    expect(processesUnder([j.lane], [], since)).toEqual([]);
  });

  it("runs with no shell: its command is the plan's, started by node", async () => {
    const j = standIn("no-shell", { before: 2000, after: 0 });
    const plan = startJob(j.file, "2026-12-10T00:00:00.000Z")!;
    const seen = processesUnder([j.lane], [], Date.now() - 5000).find((p) => p.pid === plan.pid);
    expect(seen?.command).toContain(`${process.execPath} ${plan.argv.join(" ")}`);
    expect(seen?.command).not.toMatch(/\bsh -c\b|\bcd\b|pnpm/);
    expect(await waitGone(plan, 10_000)).toBe(true);
  });

  it("is started once: a second start while it runs keeps the first", async () => {
    const j = standIn("twice", { before: 1500, after: 0 });
    const a = startJob(j.file, "2026-12-10T00:00:00.000Z")!;
    const b = startJob(j.file, "2026-12-10T00:00:01.000Z")!;
    expect(b.pid).toBe(a.pid);
    // And a launch step run again while it runs keeps its process id.
    expect(planJob(j.file, { stage: "T5", round: 1, part: 0, cwd: a.cwd, argv: a.argv, out: a.out, log: a.log }).pid).toBe(a.pid);
    expect(await waitGone(a, 10_000)).toBe(true);
  });

  it("that ended with no result is said so, and is planned again with its process forgotten", async () => {
    const j = standIn("no-result", { before: 50, after: 0, writes: false });
    const plan = startJob(j.file, "2026-12-10T00:00:00.000Z")!;
    expect(await waitGone(plan, 10_000)).toBe(true);
    expect(jobStanding(readJobPlan(j.file), false)).toBe("ended with no result");
    forgetJob(j.file);
    expect(jobStanding(readJobPlan(j.file), false)).toBe("not started");
    expect(jobAlive(readJobPlan(j.file)!)).toBe(false);
  });

  // Regression (2026-12-21, the second game's tuning stage): the machine halted the job over its slots at 26 of 30
  // chunks. Its result, which says so and holds no measure, was read as the part's result, and the stage went on to
  // the agent that reads the measures.
  it("that the machine halted is halted, not done: its result says it did not finish", async () => {
    const j = standIn("halted", { before: 50, after: 0, writes: false });
    const plan = startJob(j.file, "2026-12-10T00:00:00.000Z")!;
    expect(await waitGone(plan, 10_000)).toBe(true);
    writeFileSync(j.out, JSON.stringify({ job: { stage: "T5", round: 1, complete: false, done: 26, of: 30 }, halt: { reason: "over-slots", message: "held 6.5 cores against 4 slots for 20 minutes" }, decisions: [] }));
    const halt = jobHaltOf(j.out);
    expect(halt).toEqual({ reason: "over-slots", message: "held 6.5 cores against 4 slots for 20 minutes" });
    expect(jobStanding(readJobPlan(j.file), true, jobAlive, halt !== null)).toBe("halted");
    // Its process forgotten and its result still on file, it is halted still: nothing reads that file as a result.
    forgetJob(j.file);
    expect(jobStanding(readJobPlan(j.file), true, jobAlive, halt !== null)).toBe("halted");
    expect(jobStanding(null, true, jobAlive, true)).toBe("halted");
    // A finished job's result is no halt, and a halted result is read only once the job's process is gone.
    writeFileSync(j.out, JSON.stringify({ job: { stage: "T5", round: 1, complete: true, done: 30, of: 30 }, decisions: [] }));
    expect(jobHaltOf(j.out)).toBeNull();
    expect(jobStanding(readJobPlan(j.file), true, jobAlive, false)).toBe("done");
    expect(jobStanding({ stage: "T5", round: 1, part: 0, cwd: root, argv: [], out: "x", log: "y", pid: 1 }, true, () => true, true)).toBe("finishing");
  });

  it("reads a result written with no plan, or before a start, as before", () => {
    expect(jobStanding(null, true)).toBe("done");
    expect(jobStanding(null, false)).toBe("unplanned");
    expect(jobStanding({ stage: "T5", round: 1, part: 0, cwd: root, argv: [], out: "x", log: "y" }, true)).toBe("done");
  });
});

// The HW check's "not held" 7 (harness unit HX, HW-NH7): a stage job's plan lies in the run's record, which the public
// repository tracks, and named this machine's folders (the account's home folder among them).
describe("a job's plan as its file holds it", () => {
  it("names no folder of this machine, reads back whole, and runs from there", async () => {
    const j = standIn("plain", { before: 50, after: 100 });
    const text = readFileSync(j.file, "utf8");
    expect(text).not.toContain(root);
    expect(text).not.toMatch(/"\/(?:Users|home|private|var|tmp)\//);
    const plan = readJobPlan(j.file)!;
    expect(plan.cwd).toBe(join(root, "plain", "lane", "yard"));
    expect(plan.out).toBe(j.out);
    expect(plan.argv).toEqual([join(root, "plain", "lane", "yard", "job.mjs"), j.out]);
    const started = startJob(j.file, "2026-12-14T00:00:00.000Z")!;
    expect(readFileSync(j.file, "utf8")).not.toContain(root);
    expect(await waitGone(started, 10_000)).toBe(true);
    expect(existsSync(j.out)).toBe(true);
  });

  it("reads a plan an older runner wrote with whole paths the same", () => {
    const file = join(root, "old.job.json");
    const plan = { stage: "T5", round: 1, part: 0, cwd: "/a/lane/yard", argv: ["/a/lane/yard/harness/bin/yard.ts", "job"], out: "/a/run/p0.json", log: "/a/run/p0.job.log", pid: 7 };
    writeFileSync(file, JSON.stringify(plan));
    expect(readJobPlan(file)).toEqual(plan);
  });
});
