// What `pnpm game` and `pnpm game:soak` share (loops-game, 2026-12-05): run commands side by side from yard/, keep
// each one's output, print one line a step and the output of any that failed, and the workers flag.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { ClientPart, Manifest, Part } from "../packages/core/node/manifest.ts";
import { ManifestError, clientOf, gameArg, gameIds, hasPart, needPart, pathIn, readManifest } from "../packages/core/node/manifest.ts";
import { withSlots } from "../packages/lock/src/index.ts";
import { noteGrant, noteWait } from "../packages/lock/src/waits.ts";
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

export type Done = { readonly step: Step; readonly ok: boolean; readonly seconds: number; readonly output: string };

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

/** The pack's TypeScript project, from yard/: the nearest folder above its module that holds a tsconfig.json. */
function packProject(game: Manifest): string {
  const module = pathIn(game, game.pack.module);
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
