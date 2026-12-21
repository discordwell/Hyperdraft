// A job the session is told of (harness unit HR-C, 2026-12-10). Since HO the runner starts a stage's job itself,
// detached, and the session that ran advance heard nothing when it ended: it watched a process id by hand. `pnpm yard
// wait --game <id>` waits for the game's running job and exits once its process has, with the job's last lines and what
// to run next; the session runs it in the background and is told when it exits. Stand-in jobs here, node scripts in a
// scratch run folder; no real job runs.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { waitForJob } from "../cmd/wait.ts";
import { jobAlive, jobPlanFile, logTail, planJob, readJobPlan, startJob } from "../run/job-start.ts";
import { type RunConfig, initState, writeState } from "../run/state.ts";

const YARD = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const root = mkdtempSync(join(tmpdir(), "yard-hr-wait-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

/** A run folder with the named stages running a job part, each a stand-in that prints its lines, waits `ms`, and writes
 * its result unless `writes` is false. Returns the folder once each job is started. */
function runWith(name: string, jobs: Readonly<Record<string, { ms: number; writes?: boolean; says?: readonly string[] }>>): string {
  const dir = join(root, name, "runs", "g");
  mkdirSync(dir, { recursive: true });
  const s = initState({ game: "g", proved: [] } as unknown as RunConfig, "2026-12-10T00:00:00.000Z");
  for (const [stage, j] of Object.entries(jobs)) {
    s.stages[stage] = { ...s.stages[stage]!, status: "running", run: "job", round: 1, part: 0, work: ["job", "play"] };
    const out = join(dir, "results", stage, "r1", "p0.json");
    const script = join(root, name, `${stage}.mjs`);
    const says = (j.says ?? []).map((l) => `console.log(${JSON.stringify(l)});`).join(" ");
    writeFileSync(script, `import { writeFileSync } from "node:fs";\n${says}\nsetTimeout(() => { ${j.writes === false ? "" : `writeFileSync(${JSON.stringify(out)}, "{}");`} }, ${j.ms});\n`);
    const file = jobPlanFile(dir, stage, 1, 0);
    planJob(file, { stage, round: 1, part: 0, cwd: join(root, name), argv: [script, out], out, log: join(dir, "results", stage, "r1", "p0.job.log") });
    startJob(file, "2026-12-10T00:00:00.000Z");
  }
  writeState(dir, s);
  return dir;
}

const gone = (dir: string, stage: string): boolean => !jobAlive(readJobPlan(jobPlanFile(dir, stage, 1, 0))!);

describe("pnpm yard wait", () => {
  it("returns only once the job's process has exited, with its last lines and what to run next", async () => {
    const dir = runWith("ends", { T5: { ms: 1500, says: ["chunk 1 of 2 done", "chunk 2 of 2 done"] } });
    const since = Date.now();
    const out = await waitForJob({ dir, game: "g", poll: 100 });
    expect(Date.now() - since).toBeGreaterThanOrEqual(1000);
    expect(gone(dir, "T5")).toBe(true);
    expect(out.code).toBe(0);
    expect(out.lines[0]).toMatch(/^T5's job \(round 1, process \d+\) has exited with its result written$/);
    expect(out.lines).toContain("  chunk 2 of 2 done");
    expect(out.lines.at(-1)).toBe("then: pnpm yard advance --game g");
  });

  it("says a job that ended with no result is launched again, and exits 1", async () => {
    const dir = runWith("dies", { T5: { ms: 50, writes: false, says: ["chunk 1 failed: out of memory"] } });
    const out = await waitForJob({ dir, game: "g", poll: 100 });
    expect(out.code).toBe(1);
    expect(out.lines[0]).toMatch(/has exited with no result: advance launches it again/);
    expect(out.lines).toContain("  chunk 1 failed: out of memory");
  });

  it("with two jobs running, exits when the first ends and names the other", async () => {
    const dir = runWith("two", { T5: { ms: 200 }, T6: { ms: 4000 } });
    const out = await waitForJob({ dir, game: "g", poll: 100 });
    expect(out.lines[0]).toMatch(/^T5's job/);
    // HR check: run again at once, before advance has read the job that ended, the wait reports that job again and
    // exits; so the line says advance first, then the wait again.
    expect(out.lines.some((l) => /^T6's job still runs \(process \d+\): once `pnpm yard advance --game g` has read T5's, run `pnpm yard wait --game g` in the background again$/.test(l))).toBe(true);
    expect((await waitForJob({ dir, game: "g", poll: 100 })).lines[0]).toMatch(/^T5's job/);
    expect(gone(dir, "T6")).toBe(false);
  });

  it("with no job running, exits at once and says so", async () => {
    const dir = join(root, "none", "runs", "g");
    mkdirSync(dir, { recursive: true });
    writeState(dir, initState({ game: "g", proved: [] } as unknown as RunConfig, "2026-12-10T00:00:00.000Z"));
    expect(await waitForJob({ dir, game: "g", poll: 100 })).toEqual({ code: 0, lines: ["no job or reading of g is running", "then: pnpm yard advance --game g"] });
  });

  it("as a command run in the background, exits when the job's process has", async () => {
    const dir = runWith("command", { T5: { ms: 2000, says: ["the job's own line"] } });
    const child = spawn(process.execPath, [join(YARD, "harness", "bin", "yard.ts"), "wait", "--game", "g", "--runs", join(dir, "..")], { cwd: YARD });
    let text = "";
    child.stdout.on("data", (d) => (text += String(d)));
    const code = await new Promise<number | null>((r) => child.on("exit", r));
    expect(gone(dir, "T5")).toBe(true);
    expect(code).toBe(0);
    expect(text).toContain("  the job's own line");
    expect(text.trim().split("\n").at(-1)).toBe("then: pnpm yard advance --game g");
  });

  it("reads a long log's last lines whole", () => {
    const log = join(root, "long.log");
    writeFileSync(log, Array.from({ length: 20_000 }, (_, i) => `line ${i}`).join("\n"));
    expect(logTail(log, 3)).toEqual(["line 19997", "line 19998", "line 19999"]);
    expect(logTail(join(root, "absent.log"), 3)).toEqual([]);
    expect(existsSync(log)).toBe(true);
  });
});
