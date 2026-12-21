// The reading of a landed commit (DESIGN 2.6; the owner, 2026-12-21, BRIEF 5.89: "Run the gate alongside and report what
// it found"). A stage lands as soon as its game can be played through; everything else the harness wants to know of that
// commit is read after, by one background process a landing (`pnpm yard read`, cmd/read.ts), and holds nothing:
//
//   loops      the stage's loops, whole: `pnpm game`, `pnpm gfx`. One finding a failing step
//   checks     the stage's checks that read no long measure
//   measures   the long measures its other checks read, made by a job (jobs/gate.ts), and then those checks
//
// It reads the commit it was started on, in checkouts of that commit of its own, beside the game's lanes: one for the
// loops and the checks, one for the measures, which run for hours while the lanes and the trunk go on. Each is the game's
// one of its kind, taken in turn, so two readings of a game never write one measure at once.
//
// What it saw is written after each part to `runs/<game>/jobs/<stage>/r<n>/reading.json`, which git ignores; `advance`,
// the one writer of the run's record, files it from there (run/found.ts). A part the machine would not let it read is
// `not read`, with why. It stops nothing and halts nothing.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { type Harness, openHarness } from "../checks/registry.ts";
import { type MeasureId, UNPLAYABLE, type Unplayable, type Verdict } from "../checks/types.ts";
import { type Lane, type StageId, stageOf } from "../graph.ts";
import { measuresFor } from "../jobs/gate.ts";
import { LIMITS } from "../targets.ts";
import { MACHINE_EXIT } from "../../loops/steps.ts";
import { KIND_ENV } from "../../packages/lock/src/index.ts";
import { WAITS_ENV, waitedMs } from "../../packages/lock/src/waits.ts";
import { makeSparseLane } from "./disk.ts";
import { conesOf, holdCones } from "./game-lanes.ts";
import { type JobPlan, gateJobFolder, gateJobPlanFile, jobAlive, jobHaltOf, logTail, planJob, readJobPlan, readingFile, readingPlanFile, roundFolder, startJob } from "./job-start.ts";
import * as L from "./lanes.ts";
import { hasClient } from "./play-copy.ts";
import { processesUnder } from "./procs.ts";
import { jobProgressAt, progressLines, readProgress } from "./progress.ts";
import { runTimed } from "./push.ts";
import { gameScratch } from "./scratch.ts";
import { type Line, gapOf, inIntervals } from "./gaps.ts";
import { PARTS, type PartName, type Seen } from "./seen.ts";
import { NO_INLINE_MEASURE, UNREAD, type VerdictFile } from "./verdict.ts";

const YARD = resolve(fileURLToPath(new URL("../..", import.meta.url)));

// ---- what a reading says ------------------------------------------------------------------------------------------

/** `passed`: what was read and is well, by id: it closes a finding of an earlier reading. */
export type Part =
  | { readonly state: "read"; readonly seconds: number; readonly seen: readonly Seen[]; readonly passed: readonly string[] }
  | { readonly state: "not read"; readonly why: string };
/** A part is null until it is reached. */
export type Reading = { readonly stage: StageId; readonly round: number; readonly commit: string } & Readonly<Record<PartName, Part | null>>;

/** Where a part of checks leaves its verdicts, for `advance` to file with the run's. */
export const partVerdicts = (dir: string, id: StageId, round: number, part: "checks" | "measures"): string => join(roundFolder(dir, id, round), `${part}.verdicts.json`);

/** What a reading has written so far, for this commit; null before it wrote anything. */
export function readReading(dir: string, id: StageId, round: number, commit: string): Reading | null {
  const r = L.readJson<Reading>(readingFile(dir, id, round));
  return r !== null && r.commit === commit ? r : null;
}

export const isWhole = (r: Reading | null): boolean => r !== null && PARTS.every((p) => r[p] !== null);

const firstLine = (s: string): string => s.replace(/\s+/g, " ").trim().slice(0, 400);

/** What reads a verdict file: a check's line, for how far out a band is, and the fault codes that make it unplayable. */
export type CheckFacts = { readonly lineOf: (check: string) => Line; readonly codesOf: (check: string) => Readonly<Record<string, Unplayable>> };

/** What a verdict file saw. */
export function seenIn(file: VerdictFile, facts: CheckFacts): { readonly seen: readonly Seen[]; readonly passed: readonly string[] } {
  const seen: Seen[] = [];
  const passed: string[] = [];
  const one = (v: Verdict): Seen | null => {
    const faults = v.faults ?? [];
    const more = (n: number): string => (n > 1 ? ` (and ${n - 1} more)` : "");
    const cls = file.classes[v.check] ?? "gate";
    const listed = v.entries?.length ?? 0;
    if (v.state === "pass") return cls === "advisory" && listed > 0 ? { id: v.check, kind: "list", what: `${listed} listed: ${firstLine(v.entries![0]!.path)}${more(listed)}`, file: null, size: listed } : null;
    const unread = faults.find((f) => UNREAD.has(f.code) || f.code === "check.threw" || f.code.startsWith("verdict."));
    const said = (code?: string): string => {
      const of = code === undefined ? faults : faults.filter((f) => f.code === code);
      return `${firstLine(of[0]?.message ?? v.evidence)}${more(of.length)}`;
    };
    const at = { id: v.check, file: null, size: faults.length };
    switch (file.sides[v.check]) {
      case "unplayable": {
        const codes = facts.codesOf(v.check);
        const code = faults.find((f) => f.code in codes)?.code;
        return { ...at, kind: "unplayable", what: code === undefined ? said() : `${UNPLAYABLE[codes[code]!]}: ${said(code)}` };
      }
      case "private":
        return unread === undefined ? { ...at, kind: "private", what: said() } : { ...at, kind: "not read", what: firstLine(unread.message) };
      case "before hosting":
        return { ...at, kind: "before hosting", what: said() };
      default:
        if (unread !== undefined) return { ...at, kind: "not read", what: firstLine(unread.message) };
        if (faults.some((f) => f.code === "fights.soft-lock")) return { ...at, kind: "soft lock", what: said("fights.soft-lock") };
        if (cls === "band") return v.state === "undecided" || v.state === "untrusted" ? { ...at, kind: "not read", what: `read as ${v.state}: ${said()}` } : { ...at, kind: "band", what: said(), size: inIntervals(gapOf(v, facts.lineOf(v.check))) };
        return { ...at, kind: cls === "gate" ? "rule" : "list", what: said() };
    }
  };
  for (const v of file.verdicts) {
    const s = one(v);
    if (s === null) passed.push(v.check);
    else seen.push(s);
  }
  for (const r of file.refused) seen.push({ id: r.id, kind: "not read", what: `the registry refuses it: ${r.reason}`, file: null, size: 1, foreign: true });
  return { seen, passed };
}

export const factsOf = (h: Harness): CheckFacts => ({
  lineOf: (check) => {
    const target = h.registry.checks.get(check)?.target;
    const v = target === undefined ? undefined : h.targets[target]?.value;
    return typeof v === "number" || (Array.isArray(v) && v.length === 2) ? (v as Line) : null;
  },
  codesOf: (check) => {
    const side = h.registry.checks.get(check)?.side;
    return side?.is === "unplayable" ? side.codes : {};
  },
});

// ---- the loops ------------------------------------------------------------------------------------------------------

/** Each distinct loop of a stage's lanes (J1 and F6 hold three lanes and run two loops). */
export function loopsOf(c: L.LaneConfig, lanes: readonly Lane[]): readonly L.LoopSpec[] {
  return [...new Map(lanes.map((l) => L.loopOf(c, l)).map((loop) => [loop.cmd.join("\0"), loop])).values()];
}

/**
 * A loop as a reading runs it: on the stage's own game. `pnpm gfx` draws a game through its client, so a stage of a game
 * with no client yet has nothing of its own for that loop to draw, and it is not run: the second game's style stage was
 * read twice on the first game's pictures instead (2026-12-08). With the stage's changed files, `pnpm game` runs again
 * alone what failed for the machine (loops/steps.ts).
 */
export function loopFor(loop: L.LoopSpec, game: string, client: boolean, changedFile?: string): readonly string[] | null {
  const name = loop.cmd.join(" ");
  if (name === "pnpm game") return [...loop.cmd, "--game", game, ...(changedFile === undefined ? [] : ["--stage-changed", changedFile])];
  if (name === "pnpm gfx") return client ? [...loop.cmd, "--game", game] : null;
  return loop.cmd;
}

/** A test a failed step named, and its file from the repository's root. */
export type FailingTest = { readonly file: string; readonly test: string };
export type LoopStep = { readonly step: string; readonly ok: boolean; readonly tests: readonly FailingTest[]; readonly said: string };

/**
 * The steps a loop printed. `pnpm game` prints a line a step and a section for each that failed (`---- <step> failed:
 * <command>`, loops/steps.ts); `pnpm gfx` a line a step (loops/client.ts). A failing step names its tests (vitest's FAIL
 * lines, read against the step's `--config` folder, then `yard/`) or, for a compile, the files of its errors.
 */
export function loopSteps(out: string, exists: (path: string) => boolean): readonly LoopStep[] {
  const text = out.replace(/\x1b\[[0-9;]*m/g, "");
  const sections = new Map(text.split(/^---- /m).slice(1).map((s) => [/^(.*?) failed: /.exec(s)?.[1] ?? "", s]));
  const testsIn = (sec: string): readonly FailingTest[] => {
    const config = /--config\s+(\S+)/.exec(sec.split("\n")[0]!)?.[1];
    const base = config === undefined ? "" : config.slice(0, config.lastIndexOf("/") + 1);
    const tests = [...sec.matchAll(/^ FAIL\s+(?:\|[^|]+\|\s+)?(\S+\.test\.[cm]?[jt]sx?)(?:\s+>\s+(.*))?$/gm)].map((m) => {
      const at = [`${base}${m[1]!}`, m[1]!].map((x) => x.replace(/^\.\//, "")).find((x) => exists(`yard/${x}`)) ?? `${base}${m[1]!}`;
      return { file: `yard/${at}`, test: (m[2] ?? "").trim() };
    });
    if (tests.length > 0) return tests;
    return [...new Set([...sec.matchAll(/^(\S+?\.[cm]?[jt]sx?)\(\d+,\d+\): error TS\d+/gm)].map((m) => m[1]!.replace(/^\.\//, "")))].map((file) => ({ file: `yard/${file}`, test: "" }));
  };
  const tail = (s: string): string => firstLine(s.trim().split("\n").filter((l) => l.trim() !== "").slice(-2).join(" / "));
  const steps = new Map<string, LoopStep>();
  for (const l of text.split("\n")) {
    const game = /^(ok  |FAIL) (.+?) \([\d.]+ s\)/.exec(l);
    const gfx = /^pnpm gfx[\w:]*: (?!green in |FAILED in )(.+?) (?:(FAILED)(?: |: ).*|[\d.]+ s)$/.exec(l);
    if (game !== null) {
      const sec = sections.get(game[2]!) ?? "";
      steps.set(game[2]!, { step: game[2]!, ok: game[1] === "ok  ", tests: testsIn(sec), said: tail(sec) });
    } else if (gfx !== null) steps.set(gfx[1]!, { step: gfx[1]!, ok: gfx[2] === undefined, tests: gfx[2] === undefined ? [] : testsIn(text), said: tail(text) });
  }
  return [...steps.values()];
}

/**
 * Whether a failing test is the game's own: under the game's folders, or naming them (a test of every game that fails on
 * this one), or in shared code this stage changed. Any other is the harness's or another game's, which no stage of this
 * game mends.
 */
export function testIsGames(t: FailingTest, game: string, changed: readonly string[]): boolean {
  const own = (f: string): boolean => f.startsWith(`${L.gameDir(game)}/`) || f.startsWith(`${L.gameDocsDir(game)}/`);
  if (own(t.file) || t.test.includes(`games/${game}/`)) return true;
  const pkg = /^yard\/(?:packages|tools)\/[^/]+\//.exec(t.file)?.[0];
  return changed.includes(t.file) || (pkg !== undefined && changed.some((f) => f.startsWith(pkg)));
}

/** What a loop's steps come to: a finding a failing step, apart for tests that are not the game's. */
export function seenInLoop(steps: readonly LoopStep[], game: string, changed: readonly string[]): { readonly seen: readonly Seen[]; readonly passed: readonly string[] } {
  const seen: Seen[] = [];
  for (const s of steps.filter((x) => !x.ok)) {
    const named = (ts: readonly FailingTest[]): string => (ts.length === 0 ? s.said : `${ts.slice(0, 3).map((t) => `${t.file}${t.test === "" ? "" : ` > ${t.test}`}`).join("; ")}${ts.length > 3 ? `; and ${ts.length - 3} more` : ""}`);
    const mine = s.tests.filter((t) => testIsGames(t, game, changed));
    const others = s.tests.filter((t) => !mine.includes(t));
    if (mine.length > 0 || others.length === 0) seen.push({ id: `loop:${s.step}`, kind: "test", what: named(mine), file: mine[0]?.file ?? null, size: mine.length });
    if (others.length > 0) seen.push({ id: `loop:${s.step}${mine.length > 0 ? " (not the game's)" : ""}`, kind: "test", what: named(others), file: others[0]!.file, size: others.length, foreign: true });
  }
  return { seen, passed: steps.filter((s) => s.ok).flatMap((s) => [`loop:${s.step}`, `loop:${s.step} (not the game's)`]) };
}

// ---- the checkouts --------------------------------------------------------------------------------------------------

type Which = "reading" | "measuring" | "before";
export const treeOf = (repo: string, game: string, which: Which): string => join(gameScratch(repo, game), which);

/** Removes a scratch checkout: it holds a commit and a run's own output, no one's work. */
function dropTree(repo: string, tree: string): void {
  rmSync(tree, { recursive: true, force: true });
  L.gitTry(repo, ["worktree", "prune"]);
}

/**
 * Runs `fn` in a checkout of `commit` of the game's own for `which`, waiting for whoever holds it. It holds what a lane of
 * `lane` holds, its packages installed. One left by a process that died at the same commit is taken up as it stands (its
 * measures' job may still run in it). Why there is none: the volume lacks room, or the packages do not install.
 */
export async function inTree<T>(a: { readonly repo: string; readonly game: string; readonly commit: string; readonly lane: Lane; readonly which: Which }, fn: (tree: string) => Promise<T>): Promise<{ readonly done: T } | { readonly why: string }> {
  const tree = treeOf(a.repo, a.game, a.which);
  const lock = join(L.yardDir(a.repo), "reading", `${a.game}-${a.which}.lock`);
  mkdirSync(dirname(lock), { recursive: true });
  const text = L.lockText();
  while (L.tryLock(lock, text) !== true) await sleep(2000);
  try {
    if (!existsSync(join(tree, ".git")) || L.sha(tree, "HEAD") !== a.commit) {
      // The job of a reading that died may still work there: its commit's measures are not cut short.
      while (existsSync(tree) && processesUnder([tree], []).length > 0) await sleep(5000);
      dropTree(a.repo, tree);
      mkdirSync(dirname(tree), { recursive: true });
      const fit = makeSparseLane(a.repo, tree, a.commit, { cones: conesOf(a.game, a.lane) });
      if (!fit.ok) return { why: fit.lines.join("; ") };
    }
    const cones = holdCones(tree, a.game, a.lane);
    if (cones !== null) return { why: cones.message };
    const installed = L.installIfStale(L.readConfig(a.repo), tree, `the ${a.which} checkout of ${a.commit.slice(0, 12)}`);
    if (installed.fault !== null) return { why: installed.fault.message };
    return { done: await fn(tree) };
  } finally {
    dropTree(a.repo, tree);
    L.unlock(lock, text);
  }
}

// ---- the measures' job ----------------------------------------------------------------------------------------------

/** How many times a measures job the machine halted, or one that ran past its wall budget, is started. */
export const HALTED_STARTS = 6;
/** How many times one that ended with no result for any other reason is started. */
export const MEASURE_STARTS = 2;
/** The chunk that makes the reading of fights that cannot end (jobs/T5.job.ts `endsChunk`). */
const ENDS_CHUNK = "fight-ends";

/** The last line `harness/jobs/gate.ts --stamp` printed: the job's spec with its stamp, or a bare spec (an older tree's). */
export function gateSpecOf(stdout: string): { readonly spec: unknown; readonly stamp: string | null } {
  let last: unknown = null;
  try {
    last = JSON.parse(stdout.trim().split("\n").at(-1) ?? "null");
  } catch {
    return { spec: null, stamp: null };
  }
  if (last === null || typeof last !== "object") return { spec: null, stamp: null };
  const o = last as { readonly stamp?: unknown; readonly spec?: unknown };
  if (typeof o.stamp === "string" && /^[0-9a-f]{12}$/.test(o.stamp) && o.spec !== undefined) return { spec: o.spec, stamp: o.stamp };
  return { spec: last, stamp: null };
}

/** Copies the chunks the newest earlier round's job made under `key` into this round's: the same measures. */
function seedChunks(dir: string, id: StageId, round: number, key: string): void {
  const to = join(gateJobFolder(dir, id, round), key);
  if (existsSync(to)) return;
  for (let r = round - 1; r >= 1; r--) {
    const from = join(gateJobFolder(dir, id, r), key);
    if (!existsSync(from)) continue;
    mkdirSync(to, { recursive: true });
    for (const f of readdirSync(from)) if (f.endsWith(".json") && f !== "progress.json") copyFileSync(join(from, f), join(to, f));
    return;
  }
}

/** Whether a job's last start ended past its wall budget: its log's last line says so (cmd/job.ts, exit 3). */
export function jobPastBudget(log: string): boolean {
  return /wall budget .*start it again to continue$/.test(logTail(log, 1)[0] ?? "");
}

/** The lines of a measures job's tools that stopped on a stuck chunk: its own progress file names their files. */
function stuckLines(chunks: string): readonly string[] {
  const parts = (readProgress(jobProgressAt(chunks))?.parts ?? []).map(readProgress).filter((p) => p !== null);
  return parts.filter((p) => p.stopped !== null).flatMap((p) => progressLines(p, new Date().toISOString()));
}

/**
 * A reading of fights that cannot end, kept from an earlier job, that lacks runs people and lookers played since: those
 * runs are no part of the measures' key, so its one chunk is made again (the Beast's T5 round 9, 2026-12-15).
 */
async function endsBehind(a: ReadArgs, tree: string): Promise<boolean> {
  const reading = join(a.runs, a.game, "lab", `${ENDS_CHUNK}.json`);
  if (!existsSync(reading)) return false;
  const names = new Set([a.game]);
  try {
    names.add((await (await import("../cmd/check.ts")).loadGame(a.game)).content.name);
  } catch {
    // A person's run log names the game by its title: read from the pack where it loads, else the id alone.
  }
  return (await import("../checks/fights/every-fight-ends.check.ts")).recordedBehind(names, join(tree, "yard"), reading);
}

/**
 * Makes the measures in `tree`, keyed by what they rest on (jobs/gate.ts `measuresStamp`), so the chunks an earlier job
 * made under the same key stand. Null once they are made or the tree has none to make; else why they were not.
 */
async function makeMeasures(a: ReadArgs, dir: string, tree: string, measures: readonly MeasureId[]): Promise<string | null> {
  const yard = join(tree, "yard");
  if (!existsSync(join(yard, "harness", "jobs", "gate.ts"))) return null;
  const folder = gateJobFolder(dir, a.stage, a.round);
  mkdirSync(folder, { recursive: true });
  const shown = (log: string): string => `its log: ${log.slice(dir.length + 1)}`;
  const made = spawnSync(process.execPath, ["harness/jobs/gate.ts", "--game", a.game, "--runs", a.runs, "--stage", a.stage, "--stamp", ...(a.full ? ["--full"] : []), "--", ...measures], { cwd: yard, encoding: "utf8" });
  if (made.status !== 0) {
    const log = join(folder, "spec.log");
    writeFileSync(log, `${made.stderr ?? ""}${made.stdout ?? ""}`);
    return `its job could not be worked out (${shown(log)}): ${logTail(log, 2).join(" / ")}`;
  }
  const { spec, stamp } = gateSpecOf(made.stdout);
  if (spec === null) return null;
  const key = stamp ?? a.commit.slice(0, 12);
  const out = join(folder, `${key}.json`);
  const chunks = join(folder, key);
  const log = join(folder, `${key}.log`);
  const planFile = gateJobPlanFile(dir, a.stage, a.round);
  seedChunks(dir, a.stage, a.round, key);
  const ends = ((spec as { readonly chunks?: readonly { readonly id?: unknown }[] }).chunks ?? []).some((c) => c.id === ENDS_CHUNK);
  if (ends && existsSync(join(chunks, `${ENDS_CHUNK}.json`)) && (await endsBehind(a, tree))) {
    rmSync(out, { force: true });
    rmSync(join(chunks, `${ENDS_CHUNK}.json`), { force: true });
  }
  const specFile = join(folder, `${key}.spec.json`);
  writeFileSync(specFile, `${JSON.stringify(spec, null, 2)}\n`);
  for (let starts = 0; ; starts++) {
    const running = readJobPlan(planFile);
    if (running !== null && running.out === out && jobAlive(running)) {
      a.say(`measures: made by process ${running.pid}`);
      while (jobAlive(running)) await sleep(1000);
    }
    const halt = existsSync(out) ? jobHaltOf(out) : null;
    if (existsSync(out) && halt === null) return null;
    const past = jobPastBudget(log);
    if (starts > 0) {
      const stuck = stuckLines(chunks);
      if (stuck.length > 0) return `a measure stopped on a chunk far past its fellows (${shown(log)}): ${stuck.join(" ")}`;
      if (halt !== null && (halt.reason === "disk-floor" || starts >= HALTED_STARTS)) return `the machine halted its job${starts > 1 ? `, ${starts} starts in all` : ""}: ${halt.message}`;
      if (halt === null && starts >= (past ? HALTED_STARTS : MEASURE_STARTS)) return `its job ${past ? "ran past its wall budget" : "ended with no result"} ${starts} times (${shown(log)}): ${logTail(log, 2).join(" / ")}`;
    }
    planJob(planFile, { stage: a.stage, round: a.round, part: -1, cwd: yard, argv: [join(yard, "harness", "bin", "yard.ts"), "job", a.stage, "--game", a.game, "--round", String(a.round), "--out", out, "--spec", specFile, "--chunks", chunks], out, log });
    const started = startJob(planFile, new Date().toISOString());
    if (started?.pid === undefined) return "its job could not be started";
    a.say(`measures: ${measures.join(", ")} made by process ${started.pid}`);
    while (jobAlive(started)) await sleep(1000);
  }
}

// ---- the reading ----------------------------------------------------------------------------------------------------

export type ReadArgs = {
  readonly repo: string;
  /** The runs folder, absolute. */
  readonly runs: string;
  readonly game: string;
  readonly stage: StageId;
  readonly round: number;
  readonly commit: string;
  /** What the stage changed, from the repository's root. */
  readonly changed: readonly string[];
  /** Another harness folder (a test's scripted registry), or null for the commit's own. */
  readonly harness: string | null;
  /** The stage's first full measure (LN377): every measure is made again. */
  readonly full: boolean;
  readonly workers: number;
  readonly say: (line: string) => void;
};

/** How long a loop runs before it is stopped: its hard stop, on a machine the bench would read as loaded at its cap. */
const loopLimitMs = (loop: L.LoopSpec): number => loop.budget * LIMITS["loop.hard-stop"].value * LIMITS["loop.bench-scale"].value * 1000;

async function readLoops(a: ReadArgs, dir: string, tree: string, lanes: readonly Lane[]): Promise<Part> {
  const t0 = Date.now();
  const folder = roundFolder(dir, a.stage, a.round);
  const changedFile = join(folder, "changed.txt");
  writeFileSync(changedFile, `${a.changed.join("\n")}\n`);
  const seen: Seen[] = [];
  const passed: string[] = [];
  for (const loop of loopsOf(L.readConfig(a.repo), lanes)) {
    const cmd = loopFor(loop, a.game, hasClient(tree, a.game), changedFile);
    if (cmd === null) continue;
    const waits = join(folder, "loop.waits");
    rmSync(waits, { force: true });
    // Its time waiting for the machine's worker lock is not its own.
    const waited = (): number => (existsSync(waits) ? waitedMs(readFileSync(waits, "utf8"), Date.now()) : 0);
    const r = await runTimed(cmd[0]!, cmd.slice(1), join(tree, "yard"), loopLimitMs(loop), { ...process.env, [WAITS_ENV]: waits, [KIND_ENV]: "stage-end" }, waited);
    rmSync(waits, { force: true });
    writeFileSync(join(folder, `${loop.what.replace(/[^a-z0-9]+/gi, "-")}.log`), `${r.out}\n---- error stream\n${r.err}`);
    const id = `loop:${loop.what}`;
    a.say(`${loop.what}: ${r.hung ? "stopped at its limit" : `exit ${r.code}`} in ${Math.round(r.ms / 1000)} s`);
    if (r.hung || r.code === null || r.code === MACHINE_EXIT) {
      seen.push({ id, kind: "not read", what: r.hung ? `${loop.what} was still running after ${Math.round(r.ms / 60_000)} minutes and was stopped` : `${loop.what} failed for the machine alone`, file: null, size: 1 });
      continue;
    }
    const steps = loopSteps(`${r.out}\n${r.err}`, (p) => existsSync(join(tree, p)));
    const of = seenInLoop(steps, a.game, a.changed);
    passed.push(...of.passed);
    if (r.code === 0) passed.push(id);
    else if (of.seen.length > 0) seen.push(...of.seen);
    else seen.push({ id, kind: "test", what: firstLine((r.err || r.out).trim().split("\n").slice(-2).join(" / ")), file: null, size: 1 });
  }
  return { state: "read", seconds: Math.round((Date.now() - t0) / 1000), seen, passed };
}

/** Runs the stage's checks of one kind in the tree, and reads their verdicts. */
async function readChecks(a: ReadArgs, dir: string, tree: string, part: "checks" | "measures", facts: CheckFacts): Promise<Part> {
  const t0 = Date.now();
  const file = partVerdicts(dir, a.stage, a.round, part);
  rmSync(file, { force: true });
  const args = ["harness/bin/yard.ts", "check", "--stage", a.stage, "--game", a.game, "--runs", a.runs, "--workers", String(a.workers), "--measured", part === "checks" ? "no" : "yes", "--verdicts", file, ...(part === "checks" ? ["--record"] : []), ...(a.harness === null ? [] : ["--harness", a.harness])];
  const r = await runTimed(process.execPath, args, join(tree, "yard"), 24 * 3_600_000, { ...process.env, [NO_INLINE_MEASURE]: "1" });
  const log = join(roundFolder(dir, a.stage, a.round), `${part}.log`);
  writeFileSync(log, `${r.out}${r.err}`);
  const v = L.readJson<VerdictFile>(file);
  a.say(`${part}: ${v === null ? `not run (exit ${String(r.code)})` : `${v.verdicts.length} checks read`} in ${Math.round(r.ms / 1000)} s`);
  if (v === null) return { state: "not read", why: `yard check could not run (exit ${String(r.code)}; its log: ${log.slice(dir.length + 1)}): ${logTail(log, 2).join(" / ")}` };
  return { state: "read", seconds: Math.round((Date.now() - t0) / 1000), ...seenIn(v, facts) };
}

/** Reads the commit, writing each part as it comes. Started again for the same commit it goes on from what it wrote. */
export async function readCommit(a: ReadArgs): Promise<Reading> {
  const dir = join(a.runs, a.game);
  const lanes = stageOf(a.stage).lanes;
  const lane = L.primaryOf(lanes);
  let r: Reading = readReading(dir, a.stage, a.round, a.commit) ?? { stage: a.stage, round: a.round, commit: a.commit, loops: null, checks: null, measures: null };
  const put = (over: Partial<Record<PartName, Part>>): void => {
    r = { ...r, ...over };
    L.writeJson(readingFile(dir, a.stage, a.round), r);
  };
  mkdirSync(roundFolder(dir, a.stage, a.round), { recursive: true });
  const h = await openHarness(a.harness ?? join(YARD, "harness"));
  const facts = factsOf(h);
  if (r.loops === null || r.checks === null) {
    const t = await inTree({ repo: a.repo, game: a.game, commit: a.commit, lane, which: "reading" }, async (tree) => {
      if (r.loops === null) put({ loops: await readLoops(a, dir, tree, lanes) });
      if (r.checks === null) put({ checks: await readChecks(a, dir, tree, "checks", facts) });
    });
    if ("why" in t) put({ ...(r.loops === null ? { loops: { state: "not read", why: t.why } } : {}), ...(r.checks === null ? { checks: { state: "not read", why: t.why } } : {}) });
  }
  if (r.measures === null) {
    const measures = measuresFor([...h.registry.checks.values()].filter((c) => c.stages.includes(a.stage)));
    if (measures.length === 0) put({ measures: { state: "read", seconds: 0, seen: [], passed: [] } });
    else {
      const t = await inTree({ repo: a.repo, game: a.game, commit: a.commit, lane: "gameplay", which: "measuring" }, async (tree) => {
        const why = await makeMeasures(a, dir, tree, measures);
        put({ measures: why === null ? await readChecks(a, dir, tree, "measures", facts) : { state: "not read", why } });
      });
      if ("why" in t) put({ measures: { state: "not read", why: t.why } });
    }
  }
  return r;
}

// ---- started and watched by `advance` ---------------------------------------------------------------------------------

/** Starts the reading of a landed commit in the background, or finds it running. */
export function startReading(a: Omit<ReadArgs, "say">, now: string): JobPlan | null {
  const dir = join(a.runs, a.game);
  const folder = roundFolder(dir, a.stage, a.round);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "changed.txt"), `${a.changed.join("\n")}\n`);
  const plan = readingPlanFile(dir, a.stage, a.round);
  const out = readingFile(dir, a.stage, a.round);
  planJob(plan, {
    stage: a.stage,
    round: a.round,
    part: -1,
    cwd: YARD,
    argv: [join(YARD, "harness", "bin", "yard.ts"), "read", a.stage, "--game", a.game, "--round", String(a.round), "--commit", a.commit, "--out", out, "--changed", join(folder, "changed.txt"), "--repo", a.repo, "--runs", a.runs, "--workers", String(a.workers), ...(a.full ? ["--full"] : []), ...(a.harness === null ? [] : ["--harness", a.harness])],
    out,
    log: join(folder, "reading.log"),
  });
  return startJob(plan, now);
}
