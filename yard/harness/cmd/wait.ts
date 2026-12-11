// `pnpm yard wait --game <id>`: waits for the game's running job and exits once its process has, printing the job's
// last lines and what to run next. The session runs it in the background, as the job's launch line says, and is told
// when it exits. A job is started by the runner (run/job-start.ts) and read by `advance` only once its process is gone;
// before this command the session heard nothing when a job ended and watched its process id by hand.
//
//   pnpm yard wait --game <id> [--lines N] [--runs <dir>]
//
// With several jobs running (a job in each of two lanes), it exits when the first ends and names the others. With none
// running it exits at once and says so. It reads the run's files and starts or stops nothing.
//
// Exit: 0 a job ended with its result written, or none runs; 1 a job ended with no result (advance launches it again,
// and it continues from its chunks); 2 a usage error or no run.

import { existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type JobPlan, type LaunchedJob, jobAlive, launchedJobs, logTail } from "../run/job-start.ts";
import { readState, runPaths } from "../run/state.ts";

export const about = "--game <id>: waits for the game's running job to exit, then prints its last lines and what to run next";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

export type WaitOut = { readonly code: 0 | 1; readonly lines: readonly string[] };

export type WaitOptions = {
  readonly dir: string;
  readonly game: string;
  /** How many of the job's last lines to print. */
  readonly lines?: number;
  /** Milliseconds between looks at the job's process. */
  readonly poll?: number;
  readonly alive?: (p: JobPlan) => boolean;
};

const next = (game: string) => `then: pnpm yard advance --game ${game}`;

/** Waits until a launched job's process is gone; with none launched, returns at once. */
export async function waitForJob(o: WaitOptions): Promise<WaitOut> {
  const alive = o.alive ?? jobAlive;
  const jobs = launchedJobs(o.dir, readState(o.dir).stages);
  if (jobs.length === 0) return { code: 0, lines: [`no job of ${o.game} is running`, next(o.game)] };
  let ended: LaunchedJob | undefined;
  while ((ended = jobs.find((j) => !alive(j.plan))) === undefined) await new Promise((r) => setTimeout(r, o.poll ?? 5000));
  const result = existsSync(ended.plan.out);
  const tail = logTail(ended.plan.log, o.lines ?? 20);
  const others = jobs.filter((j) => j !== ended && alive(j.plan));
  return {
    code: result ? 0 : 1,
    lines: [
      `${ended.stage}'s job (round ${ended.round}, process ${ended.plan.pid}) has exited ${result ? "with its result written" : "with no result: advance launches it again, and it continues from its chunks"}`,
      tail.length === 0 ? `its log is empty (${relative(o.dir, ended.plan.log)})` : `its last lines (${relative(o.dir, ended.plan.log)}):`,
      ...tail.map((l) => `  ${l}`),
      ...others.map((j) => `${j.stage}'s job still runs (process ${j.plan.pid}): once \`pnpm yard advance --game ${o.game}\` has read ${ended.stage}'s, run \`pnpm yard wait --game ${o.game}\` in the background again`),
      next(o.game),
    ],
  };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, lines: { type: "string", default: "20" }, runs: { type: "string" } } });
  const lines = Number(values.lines);
  if (values.game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(values.game) || !Number.isInteger(lines) || lines < 0) {
    console.error("usage: pnpm yard wait --game <id> [--lines N] [--runs <dir>]");
    return 2;
  }
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), values.game);
  if (!existsSync(runPaths(dir).state)) {
    console.error(`yard wait: no run at ${dir}; \`pnpm yard new\` starts one`);
    return 2;
  }
  const out = await waitForJob({ dir, game: values.game, lines });
  for (const l of out.lines) console.log(l);
  return out.code;
}
