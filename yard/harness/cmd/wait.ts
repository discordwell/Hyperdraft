// `pnpm yard wait --game <id>`: waits for the game's running job, or the reading of a landed commit (run/reading.ts), and
// exits once its process has, printing its last lines and what to run next. The session runs it in the background, as
// the line that started it says, and is told when it exits. A job is started by the runner (run/job-start.ts) and read by `advance` only once its process is gone;
// before this command the session heard nothing when a job ended and watched its process id by hand.
//
//   pnpm yard wait --game <id> [--lines N] [--to-end] [--runs <dir>]
//
// With several jobs running (a job in each of two lanes), it exits when the first ends and names the others. With none
// running it exits at once and says so. It reads the run's files and starts or stops nothing.
//
// While it waits it reads each job's progress files (run/progress.ts): a chunk a tool names stuck since the wait
// began ends the wait at once, with where every measure stands and the command that plays that chunk alone, so a
// measure that hangs is told, never waited on in silence (harness unit HW, gap 2: the second game's A3 gate stood nine
// hours on one chunk). At its end it prints where each measure stands too.
//
// With --to-end a stuck chunk does not end the wait (the coordinator's backlog, 2026-12-18: on a loaded machine a slow
// chunk is named stuck long before its tool's hard bound, the wait ended on each such notice, and a session that took
// the exit for the job's end ran advance on a job still running): each notice is printed as it comes, the wait goes on
// to the process's exit, and its last lines say again which chunks were named. A tool past its hard bound still stops
// itself, which ends the job and so the wait.
//
// Exit: 0 a job ended with its result written, or none runs; 1 a job ended with no result (advance launches it again,
// and it continues from its chunks); 3 a chunk was named stuck (the job runs on; never with --to-end); 2 a usage error
// or no run.

import { existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type JobPlan, type LaunchedJob, jobAlive, logTail } from "../run/job-start.ts";
import { measuresNow, stuckKeys, watchedOf } from "../run/progress.ts";
import { readState, runPaths } from "../run/state.ts";

export const about = "--game <id> [--to-end]: waits for the game's running job or reading to exit, then prints its last lines and what to run next; a chunk named stuck ends the wait early unless --to-end";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

export type WaitOut = { readonly code: 0 | 1 | 3; readonly lines: readonly string[] };

export type WaitOptions = {
  readonly dir: string;
  readonly game: string;
  /** How many of the job's last lines to print. */
  readonly lines?: number;
  /** Milliseconds between looks at the job's process. */
  readonly poll?: number;
  readonly alive?: (p: JobPlan) => boolean;
  /** The clock progress ages are read against. */
  readonly now?: () => string;
  /** Wait through a stuck chunk's notice to the job's exit (--to-end). */
  readonly toEnd?: boolean;
  /** Told each line a --to-end wait says while it waits (the command prints them as they come). */
  readonly say?: (line: string) => void;
};

const next = (game: string) => `then: pnpm yard advance --game ${game}`;

/** Waits until a launched job's process is gone; with none launched, returns at once. */
export async function waitForJob(o: WaitOptions): Promise<WaitOut> {
  const alive = o.alive ?? jobAlive;
  const watched = watchedOf(o.dir, readState(o.dir));
  const jobs = watched.map((w) => w.job);
  if (jobs.length === 0) return { code: 0, lines: [`no job or reading of ${o.game} is running`, next(o.game)] };
  const name = (j: LaunchedJob) => watched.find((w) => w.job === j)!.name;
  const now = () => o.now?.() ?? new Date().toISOString();
  const where = () => {
    const m = measuresNow(o.dir, watched, now(), (j) => alive(j.plan));
    return m.length === 0 ? [] : ["where the measures stand:", ...m];
  };
  const before = new Set(stuckKeys(o.dir, watched));
  // What a --to-end wait was told of stuck chunks while it waited, said again at the job's exit.
  const named: string[] = [];
  let ended: LaunchedJob | undefined;
  while ((ended = jobs.find((j) => !alive(j.plan))) === undefined) {
    const fresh = [...stuckKeys(o.dir, watched)].filter((k) => !before.has(k));
    if (fresh.length > 0 && o.toEnd === true) {
      for (const k of fresh) before.add(k);
      const said = [`${now()}: a measure names ${fresh.length === 1 ? "a chunk" : `${fresh.length} chunks`} stuck, far past ${fresh.length === 1 ? "its" : "their"} fellows; the job runs on and this wait with it`, ...where()];
      for (const l of said) o.say?.(l);
      named.push(...fresh.map((k) => k.split("|").slice(1).join(" ")));
    } else if (fresh.length > 0)
      return {
        code: 3,
        lines: [
          `a measure names ${fresh.length === 1 ? "a chunk" : `${fresh.length} chunks`} stuck, far past ${fresh.length === 1 ? "its" : "their"} fellows; the job runs on, and a tool past its hard bound stops itself`,
          ...where(),
          `play a stuck chunk alone with its command above to find where it holds; run \`pnpm yard wait --game ${o.game} --to-end\` in the background to hear of the job's end and of nothing before it`,
        ],
      };
    await new Promise((r) => setTimeout(r, o.poll ?? 5000));
  }
  const what = watched.find((w) => w.job === ended)!;
  const result = what.ended();
  const tail = logTail(ended.plan.log, o.lines ?? 20);
  const others = jobs.filter((j) => j !== ended && alive(j.plan));
  return {
    code: result ? 0 : 1,
    lines: [
      `${name(ended)} (round ${ended.round}, process ${ended.plan.pid}) has exited ${result ? "with its result written" : ended.part < 0 ? "before it was whole: advance starts it again, and it goes on from what it wrote" : "with no result: advance launches it again, and it continues from its chunks"}`,
      tail.length === 0 ? `its log is empty (${relative(o.dir, ended.plan.log)})` : `its last lines (${relative(o.dir, ended.plan.log)}):`,
      ...tail.map((l) => `  ${l}`),
      ...where(),
      ...(named.length === 0 ? [] : [`named stuck while this waited: ${named.join("; ")}`]),
      ...others.map((j) => `${name(j)} still runs (process ${j.plan.pid}): once \`pnpm yard advance --game ${o.game}\` has read ${ended.stage}'s, run \`pnpm yard wait --game ${o.game}\` in the background again`),
      next(o.game),
    ],
  };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, lines: { type: "string", default: "20" }, runs: { type: "string" }, "to-end": { type: "boolean", default: false } } });
  const lines = Number(values.lines);
  if (values.game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(values.game) || !Number.isInteger(lines) || lines < 0) {
    console.error("usage: pnpm yard wait --game <id> [--lines N] [--to-end] [--runs <dir>]");
    return 2;
  }
  const dir = join(resolve(values.runs ?? join(YARD, "runs")), values.game);
  if (!existsSync(runPaths(dir).state)) {
    console.error(`yard wait: no run at ${dir}; \`pnpm yard stage-new\` starts one`);
    return 2;
  }
  const out = await waitForJob({ dir, game: values.game, lines, toEnd: values["to-end"], say: (l) => console.log(l) });
  for (const l of out.lines) console.log(l);
  return out.code;
}
