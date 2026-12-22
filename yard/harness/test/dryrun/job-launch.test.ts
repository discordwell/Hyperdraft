// A job part's launch, on the dry run (delve's ask T6-job-launcher, 2026-12-10). Its launch line is the runner's own
// `--launched <stage>=job`, which starts the job in the stage's lane (cmd/advance.ts `startJobs`, run/job-start.ts); a
// run id given for a job's part is refused; the job's result is read only once its process has exited; and a job that
// ended with no result is launched again. Before, the line was the job's own command, to be run in the background and
// recorded at once, and a result written while its launcher was still open was gated (L83 at the stage's end). The
// job here is a stand-in script in the lane; `yard job` never runs.

import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { startJobs, waitLine } from "../../cmd/advance.ts";
import { jobPlanFile, readJobPlan } from "../../run/job-start.ts";
import { readState } from "../../run/state.ts";
import { CLEAN } from "./scripts.ts";
import { DryRun, step } from "./session.ts";

const until = async (cond: () => boolean, ms = 20_000): Promise<void> => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 100));
  }
};

/** Walks the clean script until a job part is printed, and stops before the session acts on it. */
async function atJob(run: DryRun) {
  const fails: string[] = [];
  for (let i = 0; i < 60; i++) {
    const { out } = await step(run, (ok, what) => void (ok || fails.push(what)), (o) => o.launches.some((l) => l.work === "job"));
    const l = out.launches.find((x) => x.work === "job");
    if (l !== undefined) return { l, fails };
  }
  throw new Error("no job part was launched");
}

/** Puts a stand-in in the plan's place, run in the lane: it waits, writes the result unless told not to, and lingers.
 * The script itself is kept outside the lane, whose tree the stage's end reads. */
function standIn(file: string, o: { before: number; after: number; writes: boolean; result?: unknown }): void {
  const plan = readJobPlan(file)!;
  const script = join(file, "..", `stand-in-${o.writes ? (o.result === undefined ? "job" : "halts") : "dies"}.mjs`);
  const result = JSON.stringify(o.result ?? {});
  writeFileSync(script, `import { writeFileSync } from "node:fs";\nsetTimeout(() => { ${o.writes ? `writeFileSync(${JSON.stringify(plan.out)}, ${JSON.stringify(result)});` : ""} setTimeout(() => {}, ${o.after}); }, ${o.before});\n`);
  writeFileSync(file, `${JSON.stringify({ ...plan, argv: [script, plan.out] }, null, 2)}\n`);
}

describe("a job part's launch", () => {
  it("is the runner's: it starts the job in the lane, reads its result once it has exited, and launches again one that ended with nothing", async () => {
    const run = new DryRun(CLEAN);
    try {
      const { l, fails } = await atJob(run);
      expect(l.line).toBe(`pnpm yard advance --game ${run.game} --launched ${l.stage}=job`);
      // The session hears of the job's end by a wait it runs in the background (HR-C, 2026-12-10).
      expect(l.then).toBe(waitLine(run.game));
      expect(l.then).toContain(`pnpm yard wait --game ${run.game}`);
      const file = jobPlanFile(run.dir, l.stage, l.round, l.part);
      const plan = readJobPlan(file)!;
      expect(plan.argv.slice(1, 3)).toEqual(["job", l.stage]);
      expect(plan.argv[0]).toBe(join(plan.cwd, "harness", "bin", "yard.ts"));
      expect(existsSync(plan.cwd) && plan.cwd.endsWith("/yard")).toBe(true);

      // A job's part is never a workflow's.
      await expect(run.advance({ launched: [[l.stage, "wf_not_a_job"]] })).rejects.toThrow(/part is a job, which the runner starts/);

      // A job that ends with no result is launched again.
      standIn(file, { before: 50, after: 0, writes: false });
      expect(startJobs(run.dir, [l.stage], run.now())).toHaveLength(1);
      await run.advance({ launched: [[l.stage, "job"]] });
      await until(() => readJobPlan(file)!.pid !== undefined && (() => { try { process.kill(readJobPlan(file)!.pid!, 0); return false; } catch { return true; } })());
      let out = await run.advance();
      expect(readState(run.dir).stages[l.stage]!.status).toBe("ready");
      expect(run.journal().some((r) => String(r.key).startsWith(`job-ended|${l.stage}|`))).toBe(true);
      expect(out.launches.find((x) => x.stage === l.stage)?.work).toBe("job");

      // One that runs is not read; once its result is written and its process is gone, it is.
      standIn(file, { before: 5000, after: 800, writes: true });
      const started = startJobs(run.dir, [l.stage], run.now());
      expect(started[0]).toMatch(new RegExp(`^started ${l.stage}'s job in its lane \\(process \\d+`));
      expect(started[0]).toContain(`pnpm yard wait --game ${run.game}`);
      out = await run.advance({ launched: [[l.stage, "job"]] });
      // Just launched, it is named by its start line alone; at a later advance it is named with its wait.
      expect(out.lines.filter((x) => x.startsWith(`${l.stage}'s job runs`))).toEqual([]);
      out = await run.advance();
      expect(readState(run.dir).stages[l.stage]!.status).toBe("running");
      expect(out.lines.some((x) => new RegExp(`^${l.stage}'s job runs \\(process \\d+, since .+\\)\\. Run \`pnpm yard wait --game ${run.game}\` in the background`).test(x))).toBe(true);
      await until(() => existsSync(readJobPlan(file)!.out));
      await run.advance();
      expect(run.journal().some((r) => r.key === `result|${l.stage}|r${l.round}|p${l.part}`)).toBe(true);
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  });

  // Pelagic's T5, 2026-12-20: the job halted itself over the machine's slots at 22 of 40 chunks and wrote a result that
  // says so. Advance read it as the job's end and printed the stage's players for launch, with 18 measures not made.
  it("launches again a job the machine halted, which keeps its chunks: its result is not the part's", async () => {
    const run = new DryRun(CLEAN);
    try {
      const { l } = await atJob(run);
      const file = jobPlanFile(run.dir, l.stage, l.round, l.part);
      const out0 = readJobPlan(file)!.out;
      const halt = { reason: "over-slots", message: "the harness's own processes held 7.3 cores against 4 slots for 20 minutes" };
      standIn(file, { before: 50, after: 0, writes: true, result: { job: { stage: l.stage, round: l.round, game: run.game, complete: false, done: 22, of: 40 }, halt, decisions: [] } });
      expect(startJobs(run.dir, [l.stage], run.now())).toHaveLength(1);
      await run.advance({ launched: [[l.stage, "job"]] });
      await until(() => existsSync(out0) && (() => { try { process.kill(readJobPlan(file)!.pid!, 0); return false; } catch { return true; } })());
      const out = await run.advance();
      const st = readState(run.dir).stages[l.stage]!;
      expect([st.status, st.part]).toEqual(["ready", l.part]);
      expect(out.launches.find((x) => x.stage === l.stage)?.work).toBe("job");
      const row = run.journal().find((r) => String(r.key).startsWith(`job-halted|${l.stage}|r${l.round}|p${l.part}|`));
      expect(String(row?.["what"])).toContain(halt.message);
      expect(run.journal().some((r) => r.key === `result|${l.stage}|r${l.round}|p${l.part}`)).toBe(false);
      // The halted result is gone, so the job that starts again is one with no result until it writes its own.
      expect(existsSync(out0)).toBe(false);
      expect(readJobPlan(file)!.pid).toBeUndefined();
    } finally {
      run.remove();
    }
  });
});
