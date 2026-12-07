// What `pnpm game` and `pnpm game:soak` share (loops-game, 2026-12-05): run commands side by side from yard/, keep
// each one's output, print one line a step and the output of any that failed, and the workers flag.

import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { withSlots } from "../packages/lock/src/index.ts";
import { defaultWorkers } from "../packages/sim/src/pool.ts";

export const YARD = fileURLToPath(new URL("..", import.meta.url));

export type Step = {
  readonly name: string;
  readonly cmd: string;
  readonly args: readonly string[];
  readonly env?: Readonly<Record<string, string>>;
  /** The worker lock's slots the step holds while it runs (BUILD.md E1); `inner` is the threads its tests start themselves. */
  readonly slots?: { readonly hold: number; readonly inner?: number };
};

export type Done = { readonly step: Step; readonly ok: boolean; readonly seconds: number; readonly output: string };

/**
 * Runs one step from yard/, its output kept for the report. A step with `slots` waits for them on the machine's worker
 * lock (packages/lock) and runs on what it is granted: its `--maxWorkers` is cut to the grant, less `inner`.
 */
export function runStep(step: Step): Promise<Done> {
  const s = step.slots;
  if (s === undefined) return spawnStep(step);
  return withSlots(
    s.hold,
    ({ slots, env }) =>
      spawnStep({
        ...step,
        args: step.args.map((a) => (a.startsWith("--maxWorkers=") ? `--maxWorkers=${Math.max(1, slots - (s.inner ?? 0))}` : a)),
        env: { ...step.env, ...env },
      }),
    { what: step.name },
  );
}

function spawnStep(step: Step): Promise<Done> {
  const t0 = performance.now();
  return new Promise((resolve) => {
    const child = spawn(step.cmd, step.args, { cwd: YARD, env: { ...process.env, ...step.env, FORCE_COLOR: "0", NO_COLOR: "1" } });
    let output = "";
    child.stdout.on("data", (d: Buffer) => void (output += d.toString()));
    child.stderr.on("data", (d: Buffer) => void (output += d.toString()));
    child.on("close", (code) => {
      const done: Done = { step, ok: code === 0, seconds: (performance.now() - t0) / 1000, output };
      console.log(`${done.ok ? "ok  " : "FAIL"} ${step.name} (${done.seconds.toFixed(1)} s)${summary(done)}`);
      resolve(done);
    });
    child.on("error", (err) => resolve({ step, ok: false, seconds: (performance.now() - t0) / 1000, output: String(err) }));
  });
}

/** Vitest's counts, or a command's last line, after a step's name. */
function summary(d: Done): string {
  const lines = d.output.replace(/\x1b\[[0-9;]*m/g, "").split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
  const tests = lines.filter((l) => /^(Test Files|Tests)\s/.test(l));
  if (tests.length > 0) return `: ${tests.map((l) => l.replace(/\s+/g, " ")).join("; ")}`;
  return lines.length === 0 ? "" : `: ${lines[lines.length - 1]!.slice(0, 160)}`;
}

/** Prints the output of each failed step and the total; the exit code. */
export function finish(title: string, t0: number, done: readonly Done[]): number {
  const failed = done.filter((d) => !d.ok);
  for (const d of failed) console.log(`\n---- ${d.step.name} failed: ${d.step.cmd} ${d.step.args.join(" ")}\n${d.output.trimEnd()}`);
  const secs = ((performance.now() - t0) / 1000).toFixed(1);
  console.log(`\n${title}: ${failed.length === 0 ? "ok" : `${failed.length} of ${done.length} steps FAILED`} in ${secs} s`);
  return failed.length === 0 ? 0 : 1;
}

/** `--workers N` from the arguments, or the machine's default (packages/sim/src/pool.ts defaultWorkers). */
export function workersOf(argv: readonly string[]): number {
  const i = argv.indexOf("--workers");
  if (i < 0) return defaultWorkers();
  const n = Number(argv[i + 1]);
  if (!Number.isInteger(n) || n < 1) throw new Error(`--workers needs a whole number of 1 or more, got ${argv[i + 1]}`);
  return n;
}

export const tsc = (project: string): Step => ({ name: `tsc ${project}`, cmd: "node_modules/.bin/tsc", args: ["-p", project] });
/** A vitest project on `workers` threads, holding that many slots of the worker lock plus `inner` (threads its tests start). */
export const vitest = (name: string, project: string, workers: number, env?: Record<string, string>, inner = 0): Step => ({
  name,
  cmd: "node_modules/.bin/vitest",
  args: ["run", "--project", project, `--maxWorkers=${workers}`],
  slots: { hold: workers + inner, inner },
  ...(env === undefined ? {} : { env }),
});
