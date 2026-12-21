// What `pnpm game` and `pnpm game:soak` share (loops-game, 2026-12-05): run commands side by side from yard/, keep
// each one's output, print one line a step and the output of any that failed, and the workers flag.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { ClientPart, Manifest, Part } from "../packages/core/node/manifest.ts";
import { ManifestError, clientOf, gameArg, gameIds, hasPart, needPart, pathIn, readManifest } from "../packages/core/node/manifest.ts";
import { withSlots } from "../packages/lock/src/index.ts";
import { noteAlone, noteGrant, noteWait } from "../packages/lock/src/waits.ts";
import { defaultWorkers } from "../packages/sim/src/pool.ts";

export const YARD = fileURLToPath(new URL("..", import.meta.url));

export type Step = {
  readonly name: string;
  readonly cmd: string;
  readonly args: readonly string[];
  readonly env?: Readonly<Record<string, string>>;
  /** The worker lock's slots the step holds while it runs (BUILD.md E1); `inner` is the threads its tests start themselves. */
  readonly slots?: { readonly hold: number; readonly inner?: number };
  /** The part of the game's manifest the step reads; a game without it lists the step as not run (forGame). */
  readonly needs?: Part;
};

export type Done = {
  readonly step: Step;
  readonly ok: boolean;
  readonly seconds: number;
  readonly output: string;
  /** Failed for the machine alone, after a run again alone (rerunUnderLoad): why, said for the stage's end. */
  readonly machine?: string;
};

/**
 * `pnpm game`'s exit when every step that failed failed for the machine alone (a test worker killed by a signal, again
 * when run alone): a stage's end reads it as the machine's fault, holds the stage and opens no round (harness unit HX).
 */
export const MACHINE_EXIT = 75;

/**
 * Runs one step from yard/, its output kept for the report. A step with `slots` waits for them on the machine's worker
 * lock (packages/lock) and runs on what it is granted: its `--maxWorkers` is cut to the grant, less `inner`.
 */
export function runStep(step: Step): Promise<Done> {
  const s = step.slots;
  if (s === undefined) return spawnStep(step);
  noteWait("+");
  let waiting = true;
  const granted = (): void => {
    if (waiting) noteWait("-");
    waiting = false;
  };
  return withSlots(
    s.hold,
    ({ slots, env }) => {
      granted();
      noteGrant(s.hold - (s.inner ?? 0), slots - (s.inner ?? 0));
      return spawnStep({
        ...step,
        args: step.args.map((a) => (a.startsWith("--maxWorkers=") ? `--maxWorkers=${Math.max(1, slots - (s.inner ?? 0))}` : a)),
        env: { ...step.env, ...env },
      });
    },
    { what: step.name },
  ).finally(granted);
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

/**
 * The test files of a vitest run whose failures are timeouts (a test's or a hook's), or null when a file failed with
 * no timeout, or none is named. A file whose hook timed out may fail again in a later hook that reads what the timed-out
 * one never made (the screen checks' registry.test.ts: its afterAll threw on the folder its timed-out beforeAll never
 * made, and the loop exited 1 without running it again alone; ask HX-registry-afterall-hides-timeout): its every
 * failure is read with its timeout, and the run alone decides. What a loop runs again alone before it calls a step failed.
 */
export function timedOutOnly(output: string): string[] | null {
  const text = output.replace(/\x1b\[[0-9;]*m/g, "");
  if (/Unhandled (?:Error|Rejection)/.test(text)) return null;
  const blocks = text.split(/^ FAIL /m).slice(1);
  if (blocks.length === 0) return null;
  const timedOut = new Map<string, boolean>();
  for (const b of blocks) {
    const file = /^\s*(?:\|[^|]+\|\s+)?(\S+\.test\.[cm]?[jt]sx?)\b/.exec(b.split("\n")[0]!)?.[1];
    if (file === undefined) return null;
    timedOut.set(file, (timedOut.get(file) ?? false) || /(?:Test|Hook) timed out in \d+ ?ms/.test(b));
  }
  return [...timedOut.values()].every(Boolean) ? [...timedOut.keys()] : null;
}

/**
 * The test files of a vitest run that failed, whatever the failure (an assertion, a timeout, a hook), or null when an
 * error outside a test is reported or no failure names its file. What `yard new`'s proof runs again alone
 * (`rerunFailures`): under load a test that waits on the machine fails in ways other than a timeout.
 */
export function failedFiles(output: string): string[] | null {
  const text = output.replace(/\x1b\[[0-9;]*m/g, "");
  if (/Unhandled (?:Error|Rejection)/.test(text)) return null;
  const blocks = text.split(/^ FAIL /m).slice(1);
  if (blocks.length === 0) return null;
  const files = new Set<string>();
  for (const b of blocks) {
    const file = /^\s*(?:\|[^|]+\|\s+)?(\S+\.test\.[cm]?[jt]sx?)\b/.exec(b.split("\n")[0]!)?.[1];
    if (file === undefined) return null;
    files.add(file);
  }
  return [...files];
}

/** Whether a step runs vitest. */
export const isVitest = (cmd: string): boolean => /(?:^|\/)vitest$/.test(cmd);

/**
 * How many times its own timeout a test gets when it is run again alone. The run alone asks whether the test passes,
 * not how fast: the loop's budget holds the speed. Block world's A2 stage end, 2026-12-12: at a load of 30 on 16 cores
 * `harness/brief/test/runner.test.ts` timed out at 120 s in the loop and again alone, and passes alone in 51 s on a
 * quieter machine. A test that hangs still fails, later.
 */
export const ALONE_TIMEOUT_TIMES = 4;

/** The longest timeout a vitest output names ("timed out in 120000ms"), in milliseconds, or null when it names none. */
export function timeoutIn(output: string): number | null {
  const all = [...output.matchAll(/(?:Test|Hook) timed out in (\d+) ?ms/g)].map((m) => Number(m[1]));
  return all.length === 0 ? null : Math.max(...all);
}

/**
 * A vitest step's arguments to run `files` alone: on one worker, filtered to them, and, given the output that timed
 * out, with ALONE_TIMEOUT_TIMES the timeout it names for a test and for a hook.
 */
export function aloneArgs(args: readonly string[], files: readonly string[], timedOut?: string): string[] {
  const ms = timedOut === undefined ? null : timeoutIn(timedOut);
  const longer = ms === null ? [] : [`--testTimeout=${ms * ALONE_TIMEOUT_TIMES}`, `--hookTimeout=${ms * ALONE_TIMEOUT_TIMES}`];
  return [...args.filter((a) => !/^--(?:maxWorkers|testTimeout|hookTimeout)=/.test(a)), "--maxWorkers=1", ...longer, ...files];
}

/**
 * A test that times out inside a loop under load is run again alone before the loop calls it failed (BRIEF: a timeout
 * under load is run again alone before it is called a failure; the second game's T5 stage end, 2026-12-09, failed on a
 * sample that took 126 s under load and passes alone in 28 to 36 s). After every step has run, each failed vitest step
 * whose every failure is a timeout has those files run again, one step at a time, on one worker; it passes when they do,
 * and says so.
 */
export async function rerunTimeouts(done: readonly Done[], run: (s: Step) => Promise<Done> = runStep): Promise<Done[]> {
  const out: Done[] = [];
  for (const d of done) {
    const files = d.ok || !isVitest(d.step.cmd) ? null : timedOutOnly(d.output);
    if (files === null) {
      out.push(d);
      continue;
    }
    const again = await run({ ...d.step, name: `${d.step.name}: ${files.join(", ")} timed out under load, run again alone`, args: aloneArgs(d.step.args, files, d.output), slots: { hold: 1 } });
    out.push(again.ok ? { ...d, ok: true, output: `${d.output}\n${again.step.name}: passed alone in ${again.seconds.toFixed(1)} s\n` } : { ...d, output: `${d.output}\n${again.step.name}: failed alone too\n${again.output}` });
  }
  return out;
}

/**
 * `yard new`'s proof (harness/cmd/new.ts): every failed step is run again alone before the proof calls it failed, not
 * only one whose failures are all timeouts (`rerunTimeouts`, which every loop does). A vitest step runs its failed files
 * alone, on one worker, with four times a timeout it named; any other step, or a vitest step whose failure names no
 * file, runs again whole on one slot. It passes when the run alone passes, and says so. The last game's proof at a load
 * of 78 on 16 cores failed two vitest steps on failures that were not timeouts, and both passed alone (harness unit HW).
 */
export async function rerunFailures(done: readonly Done[], run: (s: Step) => Promise<Done> = runStep): Promise<Done[]> {
  const out: Done[] = [];
  for (const d of done) {
    if (d.ok) {
      out.push(d);
      continue;
    }
    const files = isVitest(d.step.cmd) ? failedFiles(d.output) : null;
    const alone: Step =
      files === null
        ? { ...d.step, name: `${d.step.name}: failed under load, run again alone`, args: isVitest(d.step.cmd) ? aloneArgs(d.step.args, [], d.output) : d.step.args, ...(d.step.slots ? { slots: { hold: 1 } } : {}) }
        : { ...d.step, name: `${d.step.name}: ${files.join(", ")} failed under load, run again alone`, args: aloneArgs(d.step.args, files, d.output), slots: { hold: 1 } };
    const again = await run(alone);
    out.push(again.ok ? { ...d, ok: true, output: `${d.output}\n${again.step.name}: passed alone in ${again.seconds.toFixed(1)} s\n` } : { ...d, output: `${d.output}\n${again.step.name}: failed alone too\n${again.output}` });
  }
  return out;
}

/** A test worker vitest reports as killed by a signal, and the test files it was running when vitest names them. */
export type WorkerSignal = { readonly signal: string; readonly files: readonly string[] };

/** Each test worker a vitest output reports killed by a signal ("Worker exited unexpectedly with signal SIGILL during
 * started state", with " while running test file(s) a, b" when it had begun one). */
export function workerSignals(output: string): WorkerSignal[] {
  const text = output.replace(/\x1b\[[0-9;]*m/g, "");
  return [...text.matchAll(/Worker exited unexpectedly with (?:exit code \d+ )?signal (SIG[A-Z0-9]+) during \w+ state(?: while running test files? ([^\n]+))?/g)].map((m) => ({
    signal: m[1]!,
    files: (m[2] ?? "").split(",").map((f) => f.trim()).filter((f) => /\.test\.[cm]?[jt]sx?$/.test(f)),
  }));
}

/** The test files a vitest output names in its FAIL lines, whatever else it reports. */
export function failLines(output: string): string[] {
  const text = output.replace(/\x1b\[[0-9;]*m/g, "");
  return [...new Set([...text.matchAll(/^ FAIL\s+(?:\|[^|]+\|\s+)?(\S+\.test\.[cm]?[jt]sx?)\b/gm)].map((m) => m[1]!))];
}

/** A test file as a vitest step names it, from yard/: read against the step's `--config` folder first, then yard/. */
export function fromYard(step: Step, file: string, exists: (path: string) => boolean = (p) => existsSync(join(YARD, p))): string {
  const config = step.args[step.args.indexOf("--config") + 1];
  const base = step.args.includes("--config") && config !== undefined ? dirname(config) : "";
  const bare = file.replace(/^\.\//, "");
  const candidates = [...(base === "" ? [] : [join(base, bare)]), bare];
  return candidates.find(exists) ?? candidates[0]!;
}

/**
 * A stage's end asks of a red step whether the machine or the work failed it (harness unit HX, gap 1). After every
 * step has run, each failed vitest step is run again alone, once, where the failure can be the machine's: a test worker
 * killed by a signal with no failing test (the sixth game's T3 end: "Worker exited unexpectedly with signal SIGILL",
 * 1,875 tests passed, and a round was opened), run again whole at its own width, or only the files vitest names; and
 * the failing test files the stage did not change (`changed`, paths from the repository's root), each alone on one
 * worker (the stuck-chunk test that failed under load at the same end and opened a round). A file the stage changed
 * that fails is the stage's and is not run again; a timeout is run again alone whatever file it is (rerunTimeouts).
 * A step that passes alone passes, and says so; one whose worker is killed again, with no failing test, is the
 * machine's (`machine`), unless it was killed again running a file it named alone, which is that file's failure; any
 * other failure alone stands. The runs alone are noted for the end's budget (noteAlone).
 */
export async function rerunUnderLoad(done: readonly Done[], changed: ReadonlySet<string>, run: (s: Step) => Promise<Done> = runStep, exists?: (path: string) => boolean): Promise<Done[]> {
  const out: Done[] = [];
  for (const d of done) {
    if (d.ok || !isVitest(d.step.cmd)) {
      out.push(d);
      continue;
    }
    const signals = workerSignals(d.output);
    const failing = failLines(d.output);
    // A timeout is run again alone whatever file it is; any other failure of a file the stage changed is the stage's.
    const timedOut = timedOutOnly(d.output) !== null;
    if (!timedOut && failing.some((f) => changed.has(`yard/${fromYard(d.step, f, exists)}`))) {
      out.push(d);
      continue;
    }
    if (signals.length === 0 && failing.length === 0) {
      out.push(d);
      continue;
    }
    const whole = signals.some((x) => x.files.length === 0);
    const files = [...new Set([...failing, ...signals.flatMap((x) => x.files)])];
    const why = signals.length > 0 ? `a test worker killed by ${[...new Set(signals.map((x) => x.signal))].join(", ")}` : timedOut ? `${files.join(", ")} timed out under load` : `${files.join(", ")} failed under load and ${files.length === 1 ? "is" : "are"} not the stage's`;
    const alone: Step = whole
      ? { ...d.step, name: `${d.step.name}: ${why}, run again whole` }
      : { ...d.step, name: `${d.step.name}: ${why}, run again alone`, args: aloneArgs(d.step.args, files, d.output), slots: { hold: 1 } };
    noteAlone("+");
    const again = await run(alone).finally(() => noteAlone("-"));
    if (again.ok) {
      out.push({ ...d, ok: true, output: `${d.output}\n${again.step.name}: passed in ${again.seconds.toFixed(1)} s\n` });
      continue;
    }
    const killedAgain = workerSignals(again.output);
    // A worker killed again while a file it named ran alone is that file's: a test that brings its worker down each time
    // it runs is no machine's, and read as one it held its stage at the gate for ever with no round to mend it (the HX
    // check). A worker that died before any file, or was killed for want of memory (SIGKILL), stays the machine's.
    // A shared worker names every file it held, so where it names several each runs alone to find whose it is.
    let own = whole ? [] : killedAgain.filter((k) => k.signal !== "SIGKILL").flatMap((k) => k.files.map((f) => ({ signal: k.signal, file: f.startsWith(YARD) ? relative(YARD, f) : f })));
    if (own.length > 1) {
      const kept: typeof own = [];
      for (const k of own) {
        noteAlone("+");
        const one = await run({ ...d.step, name: `${d.step.name}: ${k.file} alone`, args: aloneArgs(d.step.args, [k.file]), slots: { hold: 1 } }).finally(() => noteAlone("-"));
        if (!one.ok) kept.push(k);
      }
      if (kept.length > 0) own = kept;
    }
    const named = own.map((k) => ` FAIL  ${k.file} > its test worker was killed by ${k.signal} each time it ran, alone too\n`).join("");
    const machine = own.length === 0 && killedAgain.length > 0 && failLines(again.output).length === 0 ? `a test worker killed by ${killedAgain[0]!.signal} twice, with no failing test` : undefined;
    out.push({ ...d, output: `${d.output}\n${again.step.name}: failed again\n${again.output}${named}`, ...(machine === undefined ? {} : { machine }) });
  }
  return out;
}

/** Vitest's counts, or a command's last line, after a step's name. */
function summary(d: Done): string {
  const lines = d.output.replace(/\x1b\[[0-9;]*m/g, "").split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
  const tests = lines.filter((l) => /^(Test Files|Tests)\s/.test(l));
  if (tests.length > 0) return `: ${tests.map((l) => l.replace(/\s+/g, " ")).join("; ")}`;
  return lines.length === 0 ? "" : `: ${lines[lines.length - 1]!.slice(0, 160)}`;
}

/** Prints the output of each failed step and the total; the exit code: 0, 1, or MACHINE_EXIT when every step that
 * failed failed for the machine alone. */
export function finish(title: string, t0: number, done: readonly Done[]): number {
  const failed = done.filter((d) => !d.ok);
  for (const d of failed) console.log(`\n---- ${d.step.name} failed: ${d.step.cmd} ${d.step.args.join(" ")}\n${d.output.trimEnd()}`);
  const secs = ((performance.now() - t0) / 1000).toFixed(1);
  const machine = failed.length > 0 && failed.every((d) => d.machine !== undefined);
  console.log(`\n${title}: ${failed.length === 0 ? "ok" : `${failed.length} of ${done.length} steps FAILED${machine ? ` for the machine alone: ${failed.map((d) => `${d.step.name} (${d.machine})`).join("; ")}` : ""}`} in ${secs} s`);
  return failed.length === 0 ? 0 : machine ? MACHINE_EXIT : 1;
}

/** The game a loop runs on: `--game <id>` in its arguments (default four-dollars), its manifest read once. */
export const loopGame = (argv: readonly string[]): Manifest => readManifest(gameArg(argv));

/**
 * The steps a game can run. A step that needs a part the game's manifest does not name (a wiki, say) is not run, and
 * the loop says which part; it never runs that step on another game's part. The game's pack is typechecked even where
 * the loop's list does not name its package, so a loop green on a game has compiled that game.
 */
export function forGame(steps: readonly Step[], game: Manifest): Step[] {
  const run = steps.filter((s) => {
    if (s.needs === undefined || hasPart(game, s.needs)) return true;
    console.log(`not run ${s.name}: ${game.id} has no ${s.needs} (yard/games/${game.id}/game.json names none)`);
    return false;
  });
  const pack = packProject(game);
  if (!run.some((s) => s.args[0] === "-p" && s.args[1] === pack)) run.push(tsc(pack));
  return run;
}

/** The pack's TypeScript project, from yard/. */
const packProject = (game: Manifest): string => projectOf(pathIn(game, game.pack.module));

/** The TypeScript project a module is compiled by, from yard/: the nearest folder above it that holds a tsconfig.json. */
export function projectOf(module: string): string {
  for (let dir = dirname(module); relative(YARD, dir) !== "" && !relative(YARD, dir).startsWith(".."); dir = dirname(dir)) {
    if (existsSync(join(dir, "tsconfig.json"))) return relative(YARD, dir);
  }
  return relative(YARD, dirname(module));
}

/**
 * The graphics loops draw a game through its client, which the manifest's `client` names (core's `clientOf`): a client
 * with its own build (the first game's), or a module the shell draws (docs/yard/harness/X5-shell.md). A game without a
 * client is refused, and so is a game naming a client with its own build that another game names too: such a client
 * draws one game, and would draw that one in its place.
 */
export function needClient(game: Manifest, what: string): ClientPart {
  needPart(game, "client", what);
  const c = clientOf(game)!;
  if (c.kind === "app") {
    const others = gameIds().filter((id) => {
      if (id === game.id) return false;
      try {
        const o = clientOf(readManifest(id));
        return o?.kind === "app" && o.dir === c.dir;
      } catch {
        return false;
      }
    });
    if (others.length > 0) throw new ManifestError(`${game.id} names the client ${c.dir}, which ${others.join(", ")} names too: a client with its own build draws one game, so ${what} cannot draw ${game.id} with it`);
  }
  return c;
}

/**
 * A game's own client that the shell draws (`games/<id>/client`), where it has one: its types and its tests' types are
 * checked, and its unit tests run (ask delve T5-client-loop: a gameplay change turned 39 of the second game's client
 * tests red and left its types broken unseen, since the loop compiled the shell and the template but not the game's own
 * client). A client with its own build (the first game's) is the contract step's.
 */
export function clientSteps(game: Manifest, exists: (path: string) => boolean = (p) => existsSync(join(YARD, p))): Step[] {
  const c = clientOf(game);
  if (c === null || c.kind !== "shell") return [];
  const dir = relative(YARD, dirname(pathIn(game, c.module)));
  return [
    ...(exists(`${dir}/tsconfig.json`) ? [tsc(dir)] : []),
    ...(exists(`${dir}/test/tsconfig.json`) ? [tsc(`${dir}/test`)] : []),
    ...(exists(`${dir}/vitest.config.ts`) ? [{ name: `${dir} tests`, cmd: "node_modules/.bin/vitest", args: ["run", "--config", `${dir}/vitest.config.ts`] }] : []),
  ];
}

/**
 * The tests and types of a game's own art and audio tables (`yard/games/<id>/art`, `yard/games/<id>/audio`; BUILD.md
 * M2), where the game has them: a `vitest.config.ts` there is run, a `tsconfig.json` there is typechecked. A game
 * without the folders has no step, so nothing of one game's tables runs for another.
 */
export function gameTableSteps(game: Manifest): Step[] {
  return (["art", "audio"] as const).flatMap((kind) => {
    const dir = `games/${game.id}/${kind}`;
    return [
      ...(existsSync(join(YARD, dir, "vitest.config.ts")) ? [{ name: `${dir} tests`, cmd: "node_modules/.bin/vitest", args: ["run", "--config", `${dir}/vitest.config.ts`] }] : []),
      ...(existsSync(join(YARD, dir, "tsconfig.json")) ? [tsc(dir)] : []),
    ];
  });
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
