// A job part's launch done wrong every way the HO check found (delve's ask T6-job-launcher; HO-A's runner starts and
// waits for the job). On the dry run: a workflow round recorded as a job, a job's part given a run id, a stage not
// ready launched as a job, the launch recorded while the job runs, the launch line run twice while it runs. Each is
// refused or changes nothing; one job runs; the stage then ends. The job is a stand-in script; `yard job` never runs.

import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { startJobs } from "../../cmd/advance.ts";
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
const gone = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return false;
  } catch {
    return true;
  }
};
/** The processes running a script, by its path. */
const running = (script: string): number => (spawnSync("ps", ["-ww", "-A", "-o", "command="], { encoding: "utf8" }).stdout ?? "").split("\n").filter((l) => l.includes(script)).length;

describe("a job part's launch done wrong", () => {
  it("is refused or harmless every way, one job runs, and the stage ends", async () => {
    const run = new DryRun(CLEAN);
    try {
      const fails: string[] = [];
      // A workflow round recorded as a job: refused at the first round that launches one.
      const isWf = (x: { work: string }) => x.work !== "job" && x.work !== "session";
      let wf = undefined as undefined | Awaited<ReturnType<DryRun["advance"]>>["launches"][number];
      for (let i = 0; i < 20 && wf === undefined; i++) wf = (await step(run, (ok, what) => void (ok || fails.push(what)), (o) => o.launches.some(isWf))).out.launches.find(isWf);
      expect(wf).toBeDefined();
      await expect(run.advance({ launched: [[wf!.stage, "job"]] })).rejects.toThrow(/launched as a workflow: give its run id/);

      let l = null as null | NonNullable<typeof wf>;
      for (let i = 0; i < 60 && l === null; i++) {
        const { out } = await step(run, (ok, what) => void (ok || fails.push(what)), (o) => o.launches.some((x) => x.work === "job"));
        l = out.launches.find((x) => x.work === "job") ?? null;
      }
      expect(l).not.toBeNull();
      const id = l!.stage;
      const file = jobPlanFile(run.dir, id, l!.round, l!.part);
      const plan = readJobPlan(file)!;

      // A stage that is not ready, launched as a job: refused, and nothing started.
      const pending = Object.entries(run.state().stages).find(([, st]) => st.status === "pending" && st.work.includes("job"));
      if (pending !== undefined) {
        expect(startJobs(run.dir, [pending[0] as never], run.now())).toEqual([]);
        await expect(run.advance({ launched: [[pending[0] as never, "job"]] })).rejects.toThrow(/not ready/);
      }
      // A job's part given a run id: refused.
      await expect(run.advance({ launched: [[id, "wf_a_job"]] })).rejects.toThrow(/part is a job, which the runner starts/);

      // The job: a stand-in in the plan's place that writes its result after a while and lingers.
      const script = join(file, "..", "stand-in-wrong.mjs");
      writeFileSync(script, `import { writeFileSync } from "node:fs";\nsetTimeout(() => { writeFileSync(${JSON.stringify(plan.out)}, "{}"); setTimeout(() => {}, 800); }, 1500);\n`);
      writeFileSync(file, `${JSON.stringify({ ...plan, argv: [script, plan.out] }, null, 2)}\n`);
      expect(startJobs(run.dir, [id], run.now())).toHaveLength(1);
      await run.advance({ launched: [[id, "job"]] });
      const pid = readJobPlan(file)!.pid!;

      // The launch line run twice while the job runs: nothing more starts, the record stands.
      expect(startJobs(run.dir, [id], run.now())).toEqual([]);
      await run.advance({ launched: [[id, "job"]] });
      expect(readJobPlan(file)!.pid).toBe(pid);
      expect(running(script)).toBe(1);

      // Advanced while it runs: not read.
      await run.advance();
      expect(readState(run.dir).stages[id]!.status).toBe("running");

      // Once its result is written and its process is gone, it is read, and the stage goes on to its end.
      await until(() => existsSync(plan.out) && gone(pid));
      for (let i = 0; i < 40 && readState(run.dir).stages[id]!.status !== "done"; i++) await step(run, (ok, what) => void (ok || fails.push(what)));
      expect(readState(run.dir).stages[id]!.status).toBe("done");
      expect(run.journal().some((r) => r.key === `result|${id}|r${l!.round}|p${l!.part}`)).toBe(true);
      expect(running(script)).toBe(0);
      expect(fails).toEqual([]);
    } finally {
      run.remove();
    }
  }, 600_000);
});
