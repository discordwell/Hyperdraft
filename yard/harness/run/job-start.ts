// Who waits for a job (delve's ask T6-job-launcher, 2026-12-10). A stage whose part is a job used to print the job's
// command and ask the session to run it in the background, then record it with `--launched <stage>=job`. Done in that
// order at once, the job wrote its result while its launcher shell (`cd <lane>/yard && pnpm yard job ...`) was still
// open, the next advance gated the stage, and its end refused the lane for that shell (L83): a round spent on nothing.
// And a launch recorded by mistake, with no job behind it, waited for ever.
//
// Now the runner starts the job and waits for it. The launch step writes the job's plan beside its result file (its
// folder in the lane, its command, its result and its log). `pnpm yard advance --launched <stage>=job` starts it
// itself, with no shell, in a process group of its own that outlives the command, and records its process id in the
// plan. A job's result is read only once that process is gone, so nothing it started is left when the stage is gated;
// a job whose process ended with no result is launched again, and continues from its chunks. There is no line for the
// session to run in the background, so none can be recorded before it runs.
//
// The session hears of a job's end by `pnpm yard wait --game <id>` (cmd/wait.ts), which the launch prints and the
// session runs in the background: it exits once the job's process has, with the job's last lines and what to run
// next. Before, the session was told nothing when a job ended and watched its process id by hand.

import { spawn, spawnSync } from "node:child_process";
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, readSync, renameSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import type { StageId } from "../graph.ts";

/** What the runner starts for a job part, and once started, its process. */
export type JobPlan = {
  readonly stage: StageId;
  readonly round: number;
  readonly part: number;
  /** The lane's `yard/` folder: a job measures the stage's own code. */
  readonly cwd: string;
  /** The command, with no shell: the lane's own `harness/bin/yard.ts job ...`, run by this node. */
  readonly argv: readonly string[];
  /** The result file the job writes (`results/<stage>/r<n>/p<part>.json`). */
  readonly out: string;
  /** Where its output goes, in the run folder beside its result. */
  readonly log: string;
  /** Set once started. */
  readonly pid?: number;
  readonly started?: string;
};

export const jobPlanFile = (dir: string, id: StageId, round: number, part: number): string => join(dir, "results", id, `r${round}`, `p${part}.job.json`);

/**
 * A plan's folders, as its file holds them: each from the plan file's own folder, so the file names no folder of this
 * machine (a stage job's plan lies in the run's record, which a public repository tracks; the HW check's "not held" 7:
 * it named the account's home folder). A plan an older runner wrote with whole paths reads the same.
 */
const PATH_KEYS = ["cwd", "out", "log"] as const;

function fromFile(file: string, plan: JobPlan): JobPlan {
  const at = dirname(resolve(file));
  const abs = (p: string): string => resolve(at, p);
  return { ...plan, ...Object.fromEntries(PATH_KEYS.map((k) => [k, abs(plan[k])])), argv: plan.argv.map((a) => (a.startsWith("./") || a.startsWith("../") ? abs(a) : a)) };
}

function toFile(file: string, plan: JobPlan): JobPlan {
  const at = dirname(resolve(file));
  const rel = (p: string): string => {
    const r = relative(at, p);
    return r.startsWith("..") ? r : `./${r}`;
  };
  return { ...plan, ...Object.fromEntries(PATH_KEYS.map((k) => [k, rel(plan[k])])), argv: plan.argv.map((a) => (isAbsolute(a) ? rel(a) : a)) };
}

export function readJobPlan(file: string): JobPlan | null {
  if (!existsSync(file)) return null;
  try {
    return fromFile(file, JSON.parse(readFileSync(file, "utf8")) as JobPlan);
  } catch {
    return null;
  }
}

function writePlan(file: string, plan: JobPlan): void {
  const text = `${JSON.stringify(toFile(file, plan), null, 2)}\n`;
  if (existsSync(file) && readFileSync(file, "utf8") === text) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.tmp`, text);
  renameSync(`${file}.tmp`, file);
}

/**
 * A plan an older runner wrote with whole paths, written again in its own form (each folder from the plan file's own
 * folder), its process and all else kept; true when it changed. Run twice, the second changes nothing.
 */
export function writePlanForm(file: string): boolean {
  const plan = readJobPlan(file);
  if (plan === null) return false;
  const before = readFileSync(file, "utf8");
  writePlan(file, plan);
  return readFileSync(file, "utf8") !== before;
}

/** Whether the plan's process still runs: its id is alive and its command names the plan's result file (an id the
 * system gave out again does not). */
export function jobAlive(plan: JobPlan): boolean {
  if (plan.pid === undefined || plan.pid <= 1) return false;
  try {
    process.kill(plan.pid, 0);
  } catch {
    return false;
  }
  const r = spawnSync("ps", ["-ww", "-o", "command=", "-p", String(plan.pid)], { cwd: "/", encoding: "utf8" });
  return (r.stdout ?? "").includes(plan.out);
}

/**
 * Writes a job part's plan at its launch, unless the same job is planned and running already (an advance run again
 * while it runs keeps its process id). Run twice, the second writes nothing.
 */
export function planJob(file: string, plan: Omit<JobPlan, "pid" | "started">): JobPlan {
  const was = readJobPlan(file);
  if (was !== null && was.out === plan.out && jobAlive(was)) return was;
  writePlan(file, plan);
  return plan;
}

/**
 * Starts the planned job: detached, in a process group of its own, its output to its log, and its process id written
 * in the plan. Returns the plan as started, or the running one when it was started already; null when nothing is
 * planned (a launch line from before plans, which the session ran itself).
 */
export function startJob(file: string, now: string): JobPlan | null {
  const plan = readJobPlan(file);
  if (plan === null) return null;
  if (jobAlive(plan)) return plan;
  mkdirSync(dirname(plan.log), { recursive: true });
  const fd = openSync(plan.log, "a");
  try {
    const child = spawn(process.execPath, [...plan.argv], { cwd: plan.cwd, detached: true, stdio: ["ignore", fd, fd] });
    child.unref();
    if (child.pid === undefined) throw new Error(`the job ${plan.argv.join(" ")} did not start`);
    const { pid: _was, started: _then, ...rest } = plan;
    const started: JobPlan = { ...rest, pid: child.pid, started: now };
    writePlan(file, started);
    return started;
  } finally {
    closeSync(fd);
  }
}

/** Where a started job stands: its result read only once its process is gone. */
export type JobStanding = "unplanned" | "not started" | "running" | "finishing" | "ended with no result" | "halted" | "done";

/**
 * `halted`: the result on file says the machine stopped the job before its last chunk (`jobHaltOf`). It holds no
 * measure, so it is no result of the part: the job is launched again and counts the chunks it kept. Read as "done", a
 * halted job's part was taken as finished and the stage went on to the agent that reads its measures (the second
 * game's tuning stage, 2026-12-21: halted over its slots at 26 of 30 chunks, and the next part was printed).
 */
export function jobStanding(plan: JobPlan | null, resultExists: boolean, alive: (p: JobPlan) => boolean = jobAlive, halted = false): JobStanding {
  const ended: JobStanding = halted ? "halted" : "done";
  if (plan === null) return resultExists ? ended : "unplanned";
  if (plan.pid === undefined) return resultExists ? ended : "not started";
  if (alive(plan)) return resultExists ? "finishing" : "running";
  return resultExists ? ended : "ended with no result";
}

/** What halted a job whose result says it is not complete; null for a finished job's result, or one that cannot be read. */
export function jobHaltOf(out: string): { readonly reason: string; readonly message: string } | null {
  try {
    const r = JSON.parse(readFileSync(out, "utf8")) as { job?: { complete?: boolean }; halt?: { reason?: unknown; message?: unknown } };
    if (r.job?.complete !== false) return null;
    return { reason: typeof r.halt?.reason === "string" ? r.halt.reason : "halted", message: typeof r.halt?.message === "string" ? r.halt.message : "its result says it did not finish" };
  } catch {
    return null;
  }
}

/** Waits up to `ms` for a finishing job's process to be gone; true when it is. */
export async function waitGone(plan: JobPlan, ms: number, alive: (p: JobPlan) => boolean = jobAlive): Promise<boolean> {
  const until = Date.now() + ms;
  while (alive(plan)) {
    if (Date.now() > until) return false;
    await new Promise((r) => setTimeout(r, 100));
  }
  return true;
}

/** The plan with its process forgotten, so the next launch starts it again. */
export function forgetJob(file: string): void {
  const plan = readJobPlan(file);
  if (plan === null || plan.pid === undefined) return;
  const { pid: _pid, started: _started, ...rest } = plan;
  writePlan(file, rest);
}

/** A job part the run launched and has not read: its stage's round and part, and its plan as started. */
export type LaunchedJob = { readonly stage: StageId; readonly round: number; readonly part: number; readonly plan: JobPlan & { readonly pid: number } };

/** Each running stage whose part is a job with a started plan, in the run folder `dir`. */
export function launchedJobs(dir: string, stages: Readonly<Record<string, { readonly status: string; readonly round: number; readonly part: number; readonly work: readonly string[] }>>): readonly LaunchedJob[] {
  return Object.entries(stages).flatMap(([stage, st]) => {
    if (st.status !== "running" || st.work[st.part] !== "job") return [];
    const plan = readJobPlan(jobPlanFile(dir, stage, st.round, st.part));
    return plan === null || plan.pid === undefined ? [] : [{ stage, round: st.round, part: st.part, plan: { ...plan, pid: plan.pid } }];
  });
}

/** The last `n` lines of a log, read from its end: a job's log can be long. */
export function logTail(file: string, n: number): readonly string[] {
  if (!existsSync(file)) return [];
  const fd = openSync(file, "r");
  try {
    const size = fstatSync(fd).size;
    const length = Math.min(size, 64 * 1024);
    const buf = Buffer.alloc(length);
    readSync(fd, buf, 0, length, size - length);
    const lines = buf.toString("utf8").split(/\r?\n/).filter((l) => l.trim() !== "");
    // A read that began inside a line drops that line's start.
    return (length < size ? lines.slice(1) : lines).slice(-n);
  } finally {
    closeSync(fd);
  }
}

// ---- a gate's measures (harness unit HW, gap 2) -------------------------------------------------------------------

/**
 * Where a stage's gate's measures job for a round keeps its plan, spec, log, result and chunks (harness/jobs/gate.ts):
 * the run folder's `jobs/`, which git ignores, since each names this machine's folders.
 */
export const gateJobFolder = (dir: string, id: StageId, round: number): string => join(dir, "jobs", id, `r${round}`, "gate");
export const gateJobPlanFile = (dir: string, id: StageId, round: number): string => join(gateJobFolder(dir, id, round), "plan.json");

/** Each stage held at its gate for its measures, whose job has a started plan. */
export function gateJobs(dir: string, stages: Readonly<Record<string, { readonly status: string; readonly round: number; readonly hold: string | null }>>, hold: string): readonly LaunchedJob[] {
  return Object.entries(stages).flatMap(([stage, st]) => {
    if (st.status !== "gating" || st.hold !== hold) return [];
    const plan = readJobPlan(gateJobPlanFile(dir, stage, st.round));
    return plan === null || plan.pid === undefined ? [] : [{ stage, round: st.round, part: -1, plan: { ...plan, pid: plan.pid } }];
  });
}
