// A stage's life in its lane (DESIGN 2.3): `stage start` gives it a branch from the trunk in a clean lane; the
// stage's integrator commits a checkpoint at each unit's result; `stage end` merges it into the trunk and pushes.
//
// `stage end` does this, and run twice it leaves the same state:
//
//   1. Refuse, before writing anything, when: the lane holds work not in a checkpoint; a process works in the lane
//      (L83: a stage closes every process it started); the diff leaves the stage's paths, touches a check file,
//      moves a release pin, shrinks a source file by half with no reason, or adds a secret (guard.ts); a late-note
//      row is unlisted by a round launched after it was written (1.4, brief/late-notes.ts). What an end killed with
//      its advance left running (its loop, the play copy's build) is stopped first.
//   2. Fetch, merge the trunk into the lane, run the lane's loop at the merged head under its budget (L86). The bench
//      is read just before each loop (bench.ts): the budget is scaled for the machine's load outside the stage's own
//      lanes (other games' jobs among it), by at most 2, so a loop slowed by its own tests earns no longer budget. A
//      loop that ends green past its budget is carried as slow, with one open ask to the harness, and the end goes on;
//      one still running at its hard stop (LIMITS loop.hard-stop times its budget) is stopped and fails the end. Its
//      claims on the worker lock are a stage end's, served before any measure's. A loop at its hard stop on a machine
//      the bench did not read as at fault is read once more; `pnpm game` runs again alone what can be the machine's
//      (a crashed test worker, a failing file the stage did not change), and says when only the machine failed it
//      (exit 75).
//   3. Fast-forward the trunk under a local lock. Push. A rejected push is fetched, merged and retried. A push has a
//      time limit and fault codes of its own (push.ts). Before a push that carries pictures the art store's token is
//      renewed.
//   4. Move the stage's lanes to the trunk; for a stage a stop's page needs, build that stop's play copy in its lane
//      (play-copy.ts); reap what the end itself started, and delete the branch (it is merged, so `git branch -d` takes
//      it).
//
// `yard advance` drives all of it (N6): `startStage` before a stage's first launch (parking a stage that holds the
// lane but no longer runs), a checkpoint and `gateInLane` at the gate, `endStage` when the gate's reading merges, and
// `withStageEnd` when the end says no. An agent finds its lane with `whereStage` (`yard stage where`).
//
// Nothing here stashes, resets, cleans or rebases: lanes.ts refuses those for every git call.

import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir, platform } from "node:os";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { spawnSync } from "node:child_process";
import type { Verdict } from "../checks/types.ts";
import { type Lane, stageOf } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import { unlistedFaults } from "../brief/late-notes.ts";
import { type Memory, type Reading, bench, memoryLine } from "./bench.ts";
import { type Fault, STATED_FAULTS, declaredPaths, gameLanesIn, guard, heldClient, keptFaults, matchesAny, readGameLanes, unstatedShrinks } from "./guard.ts";
import { ensureLane, holdCones } from "./game-lanes.ts";
import * as L from "./lanes.ts";
import { PIN_STAGE, pinPath, writePin } from "./pin.ts";
import { defaultRenew, fetchTrunk, picturesToPush, pushTrunk, renewToken, runTimed } from "./push.ts";
import { WAITS_ENV, aloneMs, grantFactor, waitedMs } from "../../packages/lock/src/waits.ts";
import { KIND_ENV } from "../../packages/lock/src/index.ts";
import { CLIENT_CHECK, carryClientRed, clientAtEnd } from "./client-suite.ts";
import { askOnce } from "./asks.ts";
import { reapStage, records, startedDir } from "./reap.ts";
import { clientImports, copyCommand, hasClient, makeCopy, newestCopyStop, stopAfter } from "./play-copy.ts";
import { NO_INLINE_MEASURE, type VerdictFile, verdictDir } from "./verdict.ts";

export type StageArgs = { readonly repo: string; readonly game: string; readonly stage: string; readonly now?: string };

export type Out = { readonly ok: boolean; readonly faults: readonly Fault[]; readonly lines: readonly string[] };

const GAME = /^[a-z0-9][a-z0-9-]*$/;

/**
 * The config as one game's stage reads it: the machine's settings, and `worktrees`, the game's own lanes by kind. A
 * lane's worktree is read from its record when asked, so a lane `stage start` has just made is there; one the game has
 * not made yet throws, naming the start that makes it.
 */
type GameConfig = L.LaneConfig & { readonly worktrees: Readonly<Record<Lane, string>> };

function gameConfig(repo: string, game: string, stage: string): GameConfig {
  const worktrees = {} as Record<Lane, string>;
  for (const l of L.LANES)
    Object.defineProperty(worktrees, l, {
      enumerable: true,
      get: () => {
        const w = L.laneWorktree(repo, game, l);
        if (w === null) throw new Error(`${game} has no ${l} lane yet; \`yard stage start ${stage} --game ${game}\` makes it`);
        return w;
      },
    });
  return { ...L.readConfig(repo), worktrees };
}

function checked(a: StageArgs): { readonly c: GameConfig; readonly lanes: readonly Lane[]; readonly now: string } {
  if (!GAME.test(a.game)) throw new Error(`'${a.game}' is not a game id`);
  const lanes = L.lanesOf(a.stage);
  if (lanes.length === 0) throw new Error(`${a.stage} is the session's own work and holds no lane; the session commits it to the trunk`);
  return { c: gameConfig(a.repo, a.game, a.stage), lanes, now: a.now ?? new Date().toISOString() };
}

const currentBranch = (wt: string): string | null => {
  const r = L.gitTry(wt, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  return r.code === 0 ? r.out.trim() : null;
};

const mergeBase = (repo: string, a: string, b: string): string => L.git(repo, ["merge-base", a, b]).trim();

const holds = (r: L.LaneRecord | null, a: StageArgs): r is L.Held => r !== null && r.state === "held" && r.stage === a.stage && r.game === a.game;

// ---- processes: a stage closes what it started (L83) ----------------------------------------------------------------

export type Proc = { readonly pid: number; readonly command: string; readonly where: string; /** Its working folder, where the OS shows it. */ readonly cwd?: string; /** Seconds it has run. */ readonly age?: number };

/** `ps`'s elapsed time, `[[dd-]hh:]mm:ss`, in seconds. */
const seconds = (etime: string): number => {
  const [d, rest] = etime.includes("-") ? (etime.split("-") as [string, string]) : ["0", etime];
  return rest.split(":").reduce((n, x) => n * 60 + Number(x), 0) + Number(d) * 86_400;
};

/** Every process: its id, its parent, how many seconds it has run, its command. */
function table(): { pid: number; ppid: number; age: number; command: string }[] {
  const r = spawnSync("ps", ["-axww", "-o", "pid=,ppid=,etime=,command="], { cwd: "/", encoding: "utf8", maxBuffer: 1 << 26 });
  return (r.stdout ?? "")
    .split("\n")
    .map((l) => /^\s*(\d+)\s+(\d+)\s+([\d:-]+)\s+(.*)$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ pid: Number(m[1]), ppid: Number(m[2]), age: seconds(m[3]!), command: m[4]! }));
}

/** The working folder of each of these processes, where the OS shows it. */
function workingDirs(pids: readonly number[]): ReadonlyMap<number, string> {
  const out = new Map<number, string>();
  if (pids.length === 0) return out;
  if (platform() === "linux") {
    for (const pid of pids)
      try {
        out.set(pid, realpathSync(`/proc/${pid}/cwd`));
      } catch {
        // gone, or not ours to read
      }
    return out;
  }
  // Listing every process's folder costs about half a second; a list of the young ones costs next to nothing.
  const r = spawnSync("lsof", ["-nP", "-a", "-d", "cwd", "-Fpn", "-p", pids.join(",")], { cwd: "/", encoding: "utf8", maxBuffer: 1 << 26 });
  let pid = 0;
  for (const l of (r.stdout ?? "").split("\n")) {
    if (l.startsWith("p")) pid = Number(l.slice(1));
    else if (l.startsWith("n") && pid > 0) out.set(pid, l.slice(1));
  }
  return out;
}

/**
 * Processes that belong to a stage: they work in one of its lanes' worktrees, or name one in their command.
 * This process and its parents are not counted (the session that runs `stage end` may stand in the lane), nor a
 * standing process the config names. `since` (the clock's milliseconds): only processes started after it count, for
 * a process the stage did not start is not one it left (L83). Two seconds of slack cover `ps`'s whole seconds.
 */
export function processesUnder(roots: readonly string[], standing: readonly string[], since?: number): readonly Proc[] {
  const all = [...new Set(roots.flatMap((r) => (existsSync(r) ? [r, realpathSync(r)] : [r])))];
  const table0 = table();
  const parent = new Map(table0.map((p) => [p.pid, p.ppid]));
  const mine = new Set<number>();
  for (let p: number | undefined = process.pid; p !== undefined && p > 0 && !mine.has(p); p = parent.get(p)) mine.add(p);
  const young = since === undefined ? Infinity : (Date.now() - since) / 1000 + 2;
  const procs = table0.filter((p) => p.age <= young && !mine.has(p.pid));
  const cwd = workingDirs(procs.map((p) => p.pid));
  const inside = (path: string) => all.some((r) => path === r || path.startsWith(`${r}/`));
  // A lane's path as a whole word of a command: `/lanes/graphics` is not named by `/lanes/graphics-old`.
  const named = all.map((r) => new RegExp(`${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[/\\s"':])`));
  const out: Proc[] = [];
  for (const p of procs) {
    if (mine.has(p.pid) || standing.some((s) => s !== "" && p.command.includes(s))) continue;
    const at = cwd.get(p.pid);
    const where = at !== undefined && inside(at) ? "works in the lane" : named.some((re) => re.test(p.command)) ? "names the lane in its command" : null;
    if (where !== null) out.push({ pid: p.pid, command: p.command, where, age: p.age, ...(at === undefined ? {} : { cwd: at }) });
  }
  return out;
}

/** A command as it may be printed and logged: no absolute paths that name the account. */
function plain(command: string, lanes: Readonly<Record<string, string>>): string {
  let s = command;
  for (const [lane, root] of Object.entries(lanes)) {
    s = s.split(root).join(`<${lane} lane>`);
    if (existsSync(root)) s = s.split(realpathSync(root)).join(`<${lane} lane>`);
  }
  s = s.split(homedir()).join("~");
  return s.length > 120 ? `${s.slice(0, 117)}...` : s;
}

const STANDING = ["wip_autobackup"];
const standingOf = (c: L.LaneConfig): readonly string[] => c.standing ?? STANDING;

/** A play server's command line: run from a checkout's own code, or the one `yard play` runs (cmd/play.ts SERVER_FILE). */
const PLAY_SERVER = /(?:^|[\s/])(?:tools\/play-server\/serve\.ts|play-server\.mjs)(?=\s|$)/;

/**
 * The folder a play server serves, when it lies outside every one of `roots`; else null (no play server, its folder
 * inside a lane, or a relative folder whose base the OS did not show). Such a server is a preview of a recorded copy or
 * of another checkout's build, which reads nothing of the lane: the session started it, by hand from the lane's folder
 * or by a `yard play` that ran the server where it was started (2026-12-12: the third game's style stage could not
 * start, "T7 is not parked", and the second game's map round failed its end on it). A play server on a folder inside
 * the lane serves the stage's own build (a looker's) and is the stage's to close (L83).
 */
export function previewOutside(p: Proc, roots: readonly string[]): string | null {
  // `yard play` as it ran before harness unit HV, serving a stop's recorded copy in its own process: the copy lies in
  // the repository's shared git folder, outside every lane (a `--build`, `--copy` or `--text` run reads the lane's tree).
  if (/(?:^|[\s/])harness\/bin\/yard\.ts\s+play\b/.test(p.command) && !/\s--(?:build|copy|text)\b/.test(p.command)) return "the stop's recorded play copy";
  if (!PLAY_SERVER.test(p.command)) return null;
  const given = /\s--dir(?:=|\s+)(\S+)/.exec(p.command)?.[1];
  if (given === undefined) return null;
  const dir = given.startsWith("/") ? given : p.cwd === undefined ? null : join(p.cwd, given);
  if (dir === null) return null;
  const real = existsSync(dir) ? realpathSync(dir) : dir;
  const all = roots.flatMap((r) => (existsSync(r) ? [r, realpathSync(r)] : [r]));
  return all.some((r) => [dir, real].some((d) => d === r || d.startsWith(`${r}/`))) ? null : dir;
}

/**
 * A process found in a stage's lanes, as the fault that names it: `process.foreign` for one the stage did not start (a
 * preview, `previewOutside`), with the one command that stops it, which holds the stage at its gate and opens no round
 * (MACHINE_FAULTS); else `process.left`, the stage's own (L83).
 */
function processFault(p: Proc, roots: Readonly<Record<string, string>>, game: string, round: L.Held["round"] = undefined): Fault {
  // Older than the round now ending, by this machine's clock: an earlier round's, or another session's, never one this
  // round left (HV-NH7a). It holds the end as a foreign one does, with its kill line, and opens no round.
  if (round !== undefined && p.age !== undefined && p.age > (Date.now() - round.since) / 1000 + 2)
    return { code: "process.foreign", path: `pid ${p.pid}`, message: `${plain(p.command, roots)} ${p.where}, started before round ${round.n} began, so no process of this round: \`kill ${p.pid}\` stops it once you know whose it is` };
  if (previewOutside(p, Object.values(roots)) !== null)
    return { code: "process.foreign", path: `pid ${p.pid}`, message: `${plain(p.command, roots)} ${p.where}: a play server on a folder outside the lane, which no stage starts. \`kill ${p.pid}\` stops it; \`pnpm yard play --game ${game}\` serves the copy again from outside every lane` };
  return { code: "process.left", path: `pid ${p.pid}`, message: `${plain(p.command, roots)} ${p.where}; a stage closes every process it started (L83)` };
}

async function reap(procs: readonly Proc[]): Promise<void> {
  const signal = (pid: number, s: NodeJS.Signals) => {
    try {
      process.kill(pid, s);
    } catch {
      // gone
    }
  };
  for (const p of procs) signal(p.pid, "SIGTERM");
  await sleep(1000);
  for (const p of procs) signal(p.pid, "SIGKILL");
}

// ---- the trunk's lock ----------------------------------------------------------------------------------------------------

const alive = L.alive;

/** Runs `fn` holding the local lock the trunk moves under (lanes.ts `tryLock`). A lock whose process is gone is taken over. */
export async function underTrunkLock<T>(repo: string, fn: () => Promise<T>, waitMs = 15 * 60_000): Promise<T> {
  const file = join(L.yardDir(repo), "trunk.lock");
  mkdirSync(dirname(file), { recursive: true });
  const text = L.lockText();
  const until = Date.now() + waitMs;
  for (let held = L.tryLock(file, text); held !== true; held = L.tryLock(file, text)) {
    if (Date.now() > until) throw new Error(`the trunk's lock is held by process ${held}`);
    if (held !== 0) await sleep(250);
  }
  try {
    return await fn();
  } finally {
    L.unlock(file, text);
  }
}

/** Moves the trunk to `to`, which holds it. In the worktree that has it checked out, with a fast-forward merge. */
function fastForward(repo: string, trunk: string, from: string, to: string): Fault | null {
  if (from === to) return null;
  const holder = L.worktrees(repo).find((w) => w.branch === trunk);
  if (holder === undefined) {
    const r = L.gitTry(repo, ["update-ref", `refs/heads/${trunk}`, to, from]);
    return r.code === 0 ? null : { code: "trunk.moved", path: trunk, message: `the trunk could not be moved: ${r.err.trim()}` };
  }
  const r = L.gitTry(holder.path, ["merge", "--ff-only", "--no-edit", to]);
  return r.code === 0 ? null : { code: "trunk.checkout", path: trunk, message: `the trunk's checkout could not fast-forward (its own uncommitted files are in the way): ${r.err.trim().split("\n").slice(0, 3).join(" ")}` };
}

// ---- stage start ------------------------------------------------------------------------------------------------------------

export type StartOut = Out & { readonly worktree: string | null; readonly branch: string | null };

/**
 * Gives the stage a branch from the trunk in its lane. Refuses a dirty lane, and a lane another stage holds. A stage
 * whose branch holds work the trunk does not (it was parked) resumes that branch: a branch is never thrown away.
 */
export function startStage(a: StageArgs): StartOut {
  const { c, lanes, now } = checked(a);
  const primary = L.primaryOf(lanes);
  const branch = L.branchOf(a.game, a.stage);
  // The game's own lanes: one it lacks is taken from the spares or made now, and installed (game-lanes.ts).
  const made: string[] = [];
  const faults: Fault[] = [];
  for (const l of lanes) {
    const e = ensureLane(a.repo, a.game, l);
    made.push(...e.lines);
    const f = e.fault ?? (e.record === null ? null : holdCones(e.record.worktree, a.game, l));
    if (f !== null) faults.push(f);
  }
  if (faults.length > 0) return { ok: false, faults, lines: [`${a.stage} does not start: ${a.game} lacks a lane it needs`, ...made], worktree: null, branch: null };
  const wt = c.worktrees[primary];
  const recs = lanes.map((l) => L.readRecord(a.repo, a.game, l)!);
  if (recs.every((r) => holds(r, a)) && existsSync(wt) && currentBranch(wt) === branch)
    return { ok: true, faults: [], lines: [`${a.stage} already holds ${a.game}'s ${lanes.join(", ")} lane${lanes.length > 1 ? "s" : ""}; it works on ${branch}`], worktree: wt, branch };

  for (const r of recs) if (r.state === "held" && (r.stage !== a.stage || r.game !== a.game)) faults.push({ code: "lane.held", path: r.lane, message: `${a.game}'s ${r.lane} lane is held by its stage ${r.stage}; a lane runs one stage at a time` });
  for (const l of lanes) {
    const w = c.worktrees[l];
    if (!existsSync(w)) {
      faults.push({ code: "lane.missing", path: l, message: `the ${l} lane's worktree does not exist; \`yard stage lanes --make\` makes it` });
      continue;
    }
    for (const f of L.dirtyFiles(w)) faults.push({ code: "lane.dirty", path: `${l}:${f}`, message: `is not committed in the ${l} lane; a dirty lane does not start a stage` });
    if (L.gitTry(w, ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).code === 0) faults.push({ code: "lane.merging", path: l, message: `the ${l} lane is in the middle of a merge` });
  }
  const trunk = L.sha(a.repo, c.trunk);
  if (trunk === null) throw new Error(`no trunk branch '${c.trunk}'`);
  const onBranch = existsSync(wt) && currentBranch(wt) === branch;
  const prior = L.sha(a.repo, `refs/heads/${branch}`);
  const resumes = prior !== null && !onBranch && !L.isAncestor(a.repo, prior, trunk);
  if (resumes) {
    const elsewhere = L.worktrees(a.repo).find((w) => w.branch === branch);
    if (elsewhere !== undefined) faults.push({ code: "branch.checked-out", path: branch, message: "holds the stage's earlier work and is checked out in another worktree; it is resumed only in its lane" });
  }
  if (faults.length > 0) return { ok: false, faults, lines: [`${a.stage} does not start`, ...made], worktree: null, branch: null };

  if (resumes) L.git(wt, ["switch", branch]);
  else if (!onBranch) {
    if (prior !== null) {
      L.git(wt, ["switch", "--detach", trunk]);
      L.git(wt, ["branch", "-d", branch]);
    }
    L.git(wt, ["switch", "-c", branch, trunk]);
  }
  const base = onBranch || resumes ? mergeBase(a.repo, trunk, branch) : trunk;
  for (const l of lanes) if (l !== primary) L.git(c.worktrees[l], ["switch", "--detach", trunk]);
  // A lane moved to the trunk takes the trunk's packages: a free lane may have sat at an older commit since its last stage
  // ended (T1-lane-deps, 2026-12-10). A failed install holds the stage back; the next start tries again.
  const installed: string[] = [];
  for (const l of lanes) {
    const r = L.installIfStale(c, c.worktrees[l], `${a.game} ${l}`);
    if (r.fault !== null) return { ok: false, faults: [r.fault], lines: [`${a.stage} does not start: its lane's packages did not install`, ...made], worktree: null, branch: null };
    if (r.line !== null) installed.push(r.line);
  }
  for (const l of lanes) L.writeRecord(a.repo, { state: "held", lane: l, game: a.game, worktree: c.worktrees[l], stage: a.stage, primary, branch, base, started: now, since: Date.now() });
  L.clearEnded(a.repo, a.game, a.stage);
  return {
    ok: true,
    faults: [],
    lines: [...made, `${a.stage} holds ${a.game}'s ${lanes.join(", ")} lane${lanes.length > 1 ? "s" : ""}: it works in the ${primary} lane on ${branch}, ${resumes ? `resuming its earlier work (it met the trunk at ${base.slice(0, 12)})` : `from the trunk at ${trunk.slice(0, 12)}`}`, ...installed, `worktree: ${wt}`],
    worktree: wt,
    branch,
  };
}

function heldBy(a: StageArgs, lanes: readonly Lane[]): L.Held {
  const r = L.readRecord(a.repo, a.game, lanes[0]!);
  if (!holds(r, a)) throw new Error(`${a.game} ${a.stage} holds no lane; \`yard stage start ${a.stage} --game ${a.game}\` first`);
  return r;
}

// ---- checkpoints: each unit's result is a commit ----------------------------------------------------------------------

export type CheckpointArgs = StageArgs & {
  readonly unit: string;
  readonly paths: readonly string[];
  readonly shrinks?: readonly (readonly [string, string])[];
  /** Each part of a kept stage's result the unit changes, with the finding that made it false (guard.ts `keptFaults`). */
  readonly kept?: readonly (readonly [string, string])[];
  /** Each of the game's documents a later stage amends, with the finding it follows (guard.ts `amendFaults`). */
  readonly amends?: readonly (readonly [string, string])[];
};
export type CheckpointOut = Out & { readonly commit: string | null; readonly files: readonly string[]; readonly unstated?: readonly Fault[] };

/**
 * Commits one unit's result: exactly its declared paths, nothing a neighbour has half written (2.3, P12). Run again
 * with nothing new, it commits nothing. A unit's paths are files or folders from the repository root.
 */
export function checkpoint(a: CheckpointArgs): CheckpointOut {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  const wt = c.worktrees[held.primary];
  if (!/^[A-Za-z0-9][A-Za-z0-9 ._:+-]{0,79}$/.test(a.unit)) throw new Error(`'${a.unit}' is not a unit name`);
  const faults: Fault[] = [];
  if (currentBranch(wt) !== held.branch) faults.push({ code: "lane.branch", path: held.primary, message: `the lane is not on ${held.branch}` });
  const paths = a.paths.map((p) => p.replace(/^\.\//, "").replace(/\/+$/, ""));
  if (paths.length === 0) faults.push({ code: "path.none", path: "", message: "a checkpoint names the unit's paths" });
  const base = mergeBase(a.repo, c.trunk, held.branch);
  const declared = declaredPaths(a.repo, base, a.stage, a.game, lanes, gameLanesIn(wt, a.game));
  for (const p of paths) {
    if (p === "" || p.startsWith("/") || p.split("/").includes("..")) faults.push({ code: "path.bad", path: p, message: "is not a path from the repository root" });
    else if (!matchesAny(p, declared) && !matchesAny(`${p}/x`, declared)) faults.push({ code: "path.outside", path: p, message: `is outside ${a.stage}'s declared paths` });
  }
  for (const [p] of a.shrinks ?? []) if (!paths.some((q) => p === q || p.startsWith(`${q}/`))) faults.push({ code: "path.outside", path: p, message: "a shrink's reason names a file outside this unit's paths" });
  for (const [p] of a.kept ?? []) if (!paths.some((q) => p === q || p.startsWith(`${q}/`))) faults.push({ code: "path.outside", path: p, message: "a kept part's finding names a file outside this unit's paths" });
  for (const [p] of a.amends ?? []) if (!paths.some((q) => p === q || p.startsWith(`${q}/`))) faults.push({ code: "path.outside", path: p, message: "an amendment's finding names a file outside this unit's paths" });
  if (faults.length > 0) return { ok: false, faults, lines: [`no checkpoint for ${a.unit}`], commit: null, files: [] };

  // A lane adopted where it stood may lack the cones its game's stage writes in (its art run).
  const cones = holdCones(wt, a.game, held.primary);
  if (cones !== null) return { ok: false, faults: [cones], lines: [`no checkpoint for ${a.unit}`], commit: null, files: [] };
  const gone = paths.filter((p) => !existsSync(join(wt, p)));
  const tracked = gone.length === 0 ? [] : L.git(wt, ["ls-files", "--", ...gone]).split("\n").filter(Boolean);
  const present = paths.filter((p) => existsSync(join(wt, p)) || tracked.some((f) => f === p || f.startsWith(`${p}/`)));
  if (present.length > 0) L.git(wt, ["add", "-A", "--", ...present]);
  const staged = present.length === 0 ? [] : L.git(wt, ["diff", "--cached", "--name-only", "--", ...present]).split("\n").filter(Boolean);
  const shrinks = a.shrinks ?? [];
  const kept = a.kept ?? [];
  const amends = a.amends ?? [];
  if (staged.length === 0 && shrinks.length + kept.length + amends.length === 0) return { ok: true, faults: [], lines: [`${a.unit}: nothing new to commit`], commit: null, files: [] };
  const reasons = [...shrinks.map(([p, why]) => `Shrinks: ${p} ${why}`), ...kept.map(([p, why]) => `Kept: ${p} ${why}`), ...amends.map(([p, why]) => `Amends: ${p} ${why}`)];
  const message = [`checkpoint(${a.game} ${a.stage}): ${a.unit}`, ...(reasons.length ? ["", ...reasons] : [])].join("\n");
  // A reason given after the shrink was committed goes in a commit of its own; `--only` keeps a neighbour's staged files out.
  // Only the paths with something staged are named to the commit: git refuses a path it knows no file of, and a
  // declared folder that holds nothing but ignored files is one (the third game's style stage, 2026-12-12: its lane
  // kept `client/node_modules` from the slice's round and the round's checkpoint failed on it).
  const changed = present.filter((p) => staged.some((f) => f === p || f.startsWith(`${p}/`)));
  L.git(wt, staged.length > 0 ? ["commit", "--quiet", "-m", message, "--", ...changed] : ["commit", "--quiet", "--allow-empty", "--only", "-m", message]);
  const commit = L.sha(wt, "HEAD")!;
  const files = L.git(wt, ["diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD"]).split("\n").filter(Boolean);
  // A file this commit shrank by more than half with no reason is said now, with the one line that states it: the
  // stage's end refuses it, and the second game's slice spent a whole round on one such (ask T7-shrink-early).
  const unstated = files.length === 0 ? [] : unstatedShrinks(wt, base, commit, a.stage, a.game, files);
  return { ok: true, faults: [], lines: [`${a.unit}: checkpoint ${commit.slice(0, 12)}, ${files.length} file${files.length === 1 ? "" : "s"}`, ...unstated.map((f) => `${f.path} ${f.message}`)], commit, files, unstated };
}

/** F7 only, after the owner's yes: writes the game's release pin and commits it as its own checkpoint (2.4). */
export function movePin(a: StageArgs & { readonly commit: string; readonly said: string }): CheckpointOut {
  if (a.stage !== PIN_STAGE) throw new Error(`only ${PIN_STAGE} moves a release pin (2.4)`);
  const { c, lanes, now } = checked(a);
  const held = heldBy(a, lanes);
  writePin(c.worktrees[held.primary], a.game, a.commit, a.said, now);
  return checkpoint({ ...a, unit: "release pin", paths: [pinPath(a.game)] });
}

// ---- the gate, in the lane's worktree -------------------------------------------------------------------------------------

/**
 * `yard check --stage <id>` run by the lane's own tree, so a stage is gated on the code it wrote (2.1, step 2): its
 * checks load from the lane, and import the lane's packages. `check` runs that one check instead (the flat-game
 * check at the end of getting good). `harness` names another harness folder (a scripted registry in a dry run). A
 * gate a killed `advance` left running for this stage is stopped first: it would otherwise be a process left in the
 * lane at the stage's end.
 */
export async function gateInLane(a: StageArgs & { readonly runs: string; readonly workers: number; readonly harness?: string | null; readonly check?: string | null }): Promise<{ readonly code: number; readonly out: string }> {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  if (L.isHarnessStage(a.stage)) return { code: 0, out: "a harness: stage is gated by its end: the lane's loop, then selftest and backtest" };
  // A stage's gate makes again, for the lane's tree, each record its checks read that the merge before it left
  // another tree's (records.ts): never a fix round on facts the round's loop wrote before the trunk came in.
  // The gate's page checks import the game's client, which imports what it draws from: a lane that lacks it (the
  // gameplay lane holds no art run) takes it now, after the merge that may have brought the game's first finals.
  for (const l of lanes) {
    const cones = holdCones(c.worktrees[l], a.game, l);
    if (cones !== null) return { code: 2, out: cones.message };
  }
  const what = a.check ? ["--check", a.check] : ["--stage", a.stage, "--record"];
  const args = ["harness/bin/yard.ts", "check", ...what, "--game", a.game, "--runs", a.runs, "--workers", String(a.workers), ...(a.harness ? ["--harness", a.harness] : [])];
  const file = leftFile(a, "gating");
  const stopped = await stopLeft(file, ["harness/bin/yard.ts check"], `the gate of ${a.stage}`);
  // No check makes a long measure in line here, inside `advance` (NO_INLINE_MEASURE): the gate's job made them first.
  const r = await runRecorded(file, [process.execPath, ...args], join(c.worktrees[held.primary], "yard"), 24 * 3_600_000, { env: { [NO_INLINE_MEASURE]: "1" } });
  const code = r.hung || r.code === null ? 2 : r.code;
  const client = a.check || code === 2 ? [] : await clientAtGate(a, c.worktrees[held.primary], L.sha(a.repo, c.trunk));
  return { code, out: `${stopped === null ? "" : `${stopped}\n`}${r.out}${r.err}${client.map((l) => `\n${l}`).join("")}` };
}

/**
 * A stage whose work the client follows (graph.ts `clientFollows`) runs the game's client typecheck and suite at its
 * gate, as its end does, and the gate's verdict file holds it as a gate (`CLIENT_CHECK`): a round learns at its gate
 * that the client does not know what its rules now hold, not only at its end. A suite past its time at the gate adds
 * no verdict: the end runs it again under the machine's rules. Returns the lines it ran.
 */
export async function clientAtGate(a: StageArgs & { readonly runs: string }, wt: string, trunk: string | null): Promise<readonly string[]> {
  if (L.isHarnessStage(a.stage) || stageOf(a.stage).clientFollows !== true || trunk === null) return [];
  const vfile = join(verdictDir(a.runs, a.game), `${a.stage}.json`);
  if (!existsSync(vfile)) return [];
  const report = join(L.yardDir(a.repo), "client-suite", a.game, `${a.stage}.gate.json`);
  const cl = await clientAtEnd({ wt, game: a.game, trunk, gfx: false, writes: true, report, limitMs: LIMITS["loop.game"].value * 2 * 1000 });
  if (cl.fault?.code === "client.over-budget") return [`${CLIENT_CHECK}: ${cl.fault.message}; not read at the gate, and the end runs it again`];
  if (cl.fault === null && cl.lines.length === 0) return [];
  const f = JSON.parse(readFileSync(vfile, "utf8")) as VerdictFile;
  writeFileSync(vfile, `${JSON.stringify(withClientSuite(f, cl), null, 2)}\n`);
  return [`${CLIENT_CHECK}: ${cl.fault === null ? "pass" : "fail"}`, ...cl.lines];
}

/** A verdict file with the client's suite as a gate of its own: failing on the stage's own red, passing otherwise. */
export function withClientSuite(file: VerdictFile, cl: { readonly fault: Fault | null; readonly lines: readonly string[] }): VerdictFile {
  const v: Verdict = {
    check: CLIENT_CHECK,
    state: cl.fault === null ? "pass" : "fail",
    examined: 1,
    stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", ...file.machine },
    faults: cl.fault === null ? [] : [{ code: cl.fault.code, path: cl.fault.path, message: cl.fault.message, row: null, fix: null }],
    evidence: cl.fault === null ? cl.lines.join("; ") : cl.fault.message,
  };
  return { ...file, verdicts: [...file.verdicts.filter((x) => x.check !== CLIENT_CHECK), v], classes: { ...file.classes, [CLIENT_CHECK]: "gate" }, holds: { ...file.holds, [CLIENT_CHECK]: true }, blocking: [...file.blocking.filter((x) => x !== CLIENT_CHECK), ...(cl.fault === null ? [] : [CLIENT_CHECK])] };
}

// ---- what a killed `advance` leaves in a lane ----------------------------------------------------------------------
//
// A gate's check and an end's loop run in the stage's lane, each in a process group of its own. When the advance
// that started one is killed, it runs on: it would refuse the stage's end as a process left in the lane, and two
// gates would write one verdict file. So each writes its process id to a file while it runs, and the next gate or end
// of the stage stops what the file names first.

/** Where a stage's gate (`gating`) or end's loop (`ending`) writes its process id while it runs. */
const leftFile = (a: StageArgs, what: "gating" | "ending"): string => join(L.yardDir(a.repo), what, a.game, `${a.stage.replace(":", "-")}.pid`);

/** The most of a loop's waiting for the machine's worker lock that its budget forgives: past it the loop is stopped.
 * A lane config's `lockWaitCap` (seconds) sets it for a test. */
const WAIT_CAP_MS = 60 * 60_000;

/** The most of a loop's runs again alone its budget forgives, in budgets (the loop's own ALONE_TIMEOUT_TIMES). */
const ALONE_TIMES = 4;

/** `pnpm game`'s exit when every step it failed failed for the machine alone (loops/steps.ts MACHINE_EXIT). */
export const LOOP_MACHINE_EXIT = 75;

/**
 * Runs a loop under its budget `limitMs`, its process recorded in `file`, and stops it at `stopMs` (the budget unless
 * given: a stage end's hard stop). The time its steps stand waiting for the machine's worker lock
 * (packages/lock/src/waits.ts) is not counted, up to `capMs`: `waited` is that time, and `waitedAll` the whole wait,
 * which past the cap is the machine's other jobs and not the loop. `past`: it ended before it was stopped, and past its
 * budget by the same count.
 */
async function runRecorded(file: string, cmd: readonly string[], cwd: string, limitMs: number, o: { readonly capMs?: number; readonly env?: Readonly<Record<string, string>>; readonly stopMs?: number } = {}): Promise<Awaited<ReturnType<typeof runTimed>> & { readonly waited: number; readonly waitedAll: number; readonly thin: number; readonly alone: number; readonly past: boolean }> {
  const capMs = o.capMs ?? WAIT_CAP_MS;
  const stopMs = o.stopMs ?? limitMs;
  mkdirSync(dirname(file), { recursive: true });
  const waits = `${file}.waits`;
  rmSync(waits, { force: true });
  const text = (): string => (existsSync(waits) ? readFileSync(waits, "utf8") : "");
  const waited = (): number => Math.min(capMs, waitedMs(text(), Date.now()));
  // `thin`: how many times fewer workers than it asked for a step of the loop ran on (1: all of them). The budget and
  // the stop are stretched by it: the machine's sharing, not the loop's tests.
  const thin = (): number => grantFactor(text());
  // `alone`: what the loop ran again alone to ask whether the machine failed it (loops/steps.ts rerunUnderLoad), up to
  // ALONE_TIMES its budget: a question of the machine, not the loop's speed.
  const alone = (): number => Math.min(limitMs * ALONE_TIMES, aloneMs(text(), Date.now()));
  try {
    // The loop's claims on the worker lock are a stage end's: served before any measure's (packages/lock shares.ts).
    const r = await runTimed("/bin/sh", ["-c", 'echo $$ > "$0"; exec "$@"', file, ...cmd], cwd, stopMs, { ...process.env, ...o.env, [WAITS_ENV]: waits, [KIND_ENV]: "stage-end" }, () => waited() + stopMs * (thin() - 1) + alone());
    const [w, t, al] = [waited(), thin(), alone()];
    return { ...r, waited: w, waitedAll: waitedMs(text(), Date.now()), thin: t, alone: al, past: !r.hung && r.ms - w - al > limitMs * t };
  } finally {
    rmSync(file, { force: true });
    rmSync(waits, { force: true });
  }
}

/** Stops the process `file` names, when it still runs a command holding one of `runs` (a process id the system gave
 * out again is left alone). Returns a line when it stopped one. */
async function stopLeft(file: string, runs: readonly string[], what: string): Promise<string | null> {
  if (!existsSync(file)) return null;
  const pid = Number(readFileSync(file, "utf8").trim());
  rmSync(file, { force: true });
  const p = table().find((x) => x.pid === pid);
  if (p === undefined || pid <= 1 || !runs.some((r) => r !== "" && p.command.includes(r))) return null;
  await reapGroups([pid]);
  return `stopped ${what} (process ${pid}), which a killed advance left running`;
}

/** Each process and its group (a gate runs in a group of its own), then waits until they are gone. */
async function reapGroups(pids: readonly number[]): Promise<void> {
  const signal = (pid: number, s: NodeJS.Signals) => {
    for (const target of [-pid, pid])
      try {
        process.kill(target, s);
      } catch {
        // gone, or not a group
      }
  };
  for (const p of pids) signal(p, "SIGTERM");
  for (let i = 0; i < 50 && pids.some(alive); i++) await sleep(100);
  for (const p of pids) if (alive(p)) signal(p, "SIGKILL");
  for (let i = 0; i < 50 && pids.some(alive); i++) await sleep(100);
}

// ---- for the agents and the runner: where a stage works, and a stage set aside ---------------------------------------

/** The folder of the lane a stage works in (`yard stage where`): its agents work there and nowhere else. Only while
 * the stage holds the lane, so an agent never writes into another stage's branch. */
export function whereStage(a: StageArgs): string {
  const { c, lanes } = checked(a);
  return c.worktrees[heldBy(a, lanes).primary];
}

/**
 * Whether the stage holds its lanes now; ended (its end merged, and it has not started again); parked (its lanes
 * went to another stage, and its work waits on its branch); or none of these.
 */
export function laneStateOf(a: StageArgs): "held" | "ended" | "parked" | "none" {
  const { lanes } = checked(a);
  if (holds(L.readRecord(a.repo, a.game, lanes[0]!), a)) return "held";
  if (L.readEnded(a.repo, a.game, a.stage) !== null) return "ended";
  return L.sha(a.repo, `refs/heads/${L.branchOf(a.game, a.stage)}`) === null ? "none" : "parked";
}

/** The subject of the commit `stage end` makes when it merges the trunk into a stage's lane before its loop. */
export const trunkMergeSubject = (game: string, stage: string): string => `merge(${game} ${stage}): the trunk into the lane`;

/**
 * What the stage's lane holds that `since` (the lane's head at a round's checkpoint) did not: files not committed, and
 * commits on its branch other than its end's merges of the trunk and commits that change no file. Empty when the lane is as that round's gate left it,
 * which is when `advance --regate` may read that round again.
 */
export function changedSince(a: StageArgs, since: string): readonly string[] {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  const wt = c.worktrees[held.primary];
  const out: string[] = [];
  for (const l of lanes) for (const f of L.dirtyFiles(c.worktrees[l])) out.push(`${l}:${f} is not committed`);
  if (currentBranch(wt) !== held.branch) out.push(`the ${held.primary} lane is not on ${held.branch}`);
  const head = L.sha(a.repo, `refs/heads/${held.branch}`);
  if (head === null || !L.isAncestor(a.repo, since, head)) return [...out, `${held.branch} no longer holds the round's checkpoint ${since.slice(0, 12)}`];
  const not = [since, c.trunk, ...(c.remote !== null && L.sha(a.repo, `refs/remotes/${c.remote}/${c.trunk}`) !== null ? [`refs/remotes/${c.remote}/${c.trunk}`] : [])];
  const merge = trunkMergeSubject(a.game, a.stage);
  for (const l of L.git(a.repo, ["log", "--format=%H%x09%s", head, "--not", ...not]).split("\n").filter(Boolean)) {
    const [commit, subject] = l.split("\t") as [string, string];
    if (subject === merge) continue;
    // A commit that changes no file is a reason stated after the fact (`checkpoint --shrinks` with nothing staged): the
    // gate reads the same tree, and the reason is what its end asked for (the third game's slice, 2026-12-11: round 11
    // failed its end on an unstated shrink alone, and the regate refused the commit that stated it).
    const parents = L.git(a.repo, ["rev-list", "--parents", "-n", "1", commit]).trim().split(" ").slice(1);
    const tree = (rev: string): string => L.git(a.repo, ["rev-parse", "--verify", `${rev}^{tree}`]).trim();
    if (parents.length === 1 && tree(commit) === tree(parents[0]!)) continue;
    out.push(`${commit.slice(0, 12)} ("${subject}") was committed after the round's checkpoint`);
  }
  return out;
}

/**
 * Sets aside a stage that holds its lanes but no longer runs, so another stage can start there: a step back reopened
 * it, or it waits for a certificate another stage of its lane renews (2.5, 2.6). What its rounds left in its paths
 * is committed on its branch, which stays; its next start resumes it. Refuses, like `stage end`, a process left in
 * its lanes and work outside its paths.
 */
export function parkStage(a: StageArgs): Out {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  const roots = Object.fromEntries(lanes.map((l) => [l, c.worktrees[l]]));
  const faults: Fault[] = processesUnder(Object.values(roots), standingOf(c), held.since).map((p) => processFault(p, roots, a.game));
  if (faults.length === 0) {
    const cp = checkpoint({ ...a, unit: "parked", paths: stagePaths(a) });
    faults.push(...cp.faults);
    for (const l of lanes) for (const f of L.dirtyFiles(c.worktrees[l])) faults.push({ code: "lane.dirty", path: `${l}:${f}`, message: "is outside the stage's paths and not committed; a parked stage keeps its work on its branch" });
  }
  if (faults.length > 0) return { ok: false, faults, lines: [`${a.stage} is not parked, so its lane cannot start another stage`] };
  const trunk = L.sha(a.repo, c.trunk)!;
  for (const l of lanes) L.git(c.worktrees[l], ["switch", "--detach", trunk]);
  for (const l of lanes) L.writeRecord(a.repo, { state: "free", lane: l, game: a.game, worktree: c.worktrees[l], last: null });
  return { ok: true, faults: [], lines: [`${a.stage} is parked: its work stays on ${held.branch}, and its next start resumes it`] };
}

// ---- stage end -------------------------------------------------------------------------------------------------------------

export type EndOut = {
  readonly stage: string;
  readonly game: string;
  /** merged: the trunk holds the stage. refused: step 1 said no and nothing was written. failed: a later step said no. */
  readonly state: "merged" | "refused" | "failed";
  readonly merged: string | null;
  /** Whether the trunk reached the remote; null when there is no remote. */
  readonly pushed: boolean | null;
  readonly faults: readonly Fault[];
  readonly lines: readonly string[];
  /** Check files a harness: stage changed: each is listed in "Decided in your seat" (2.3). */
  readonly checkFiles: readonly string[];
};

const tail = (s: string): string => s.trim().split("\n").slice(-3).join(" ").slice(0, 300);

/**
 * What a failed loop said, for the fault a fix round reads: the steps it printed as failed (loops/steps.ts prints
 * `FAIL <step>` on its output), else the end of its output. Its error stream alone is not the answer: while a step waits
 * for the machine's worker lock the stream fills with waiting lines, and on 2026-12-09 a stage's fault quoted three of
 * those and no failed step. The whole output is kept in `log` when one is given.
 */
export function loopSaid(r: { readonly out: string; readonly err: string }, log?: string): string {
  if (log !== undefined) {
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, `${r.out}\n---- error stream\n${r.err}`);
  }
  const failed = r.out.split("\n").filter((l) => /^FAIL /.test(l)).map((l) => l.trim().slice(0, 200));
  const quiet = (t: string): string => t.split("\n").filter((l) => !/^worker lock: .* waits for slots/.test(l)).join("\n");
  const said = failed.length > 0 ? failed.slice(0, 4).join("; ") : tail(quiet(r.out) || quiet(r.err));
  return `${said}${log !== undefined ? ` (its whole output: ${log})` : ""}`;
}

/** A test a failed loop named: the loop's step, the test file from the repository's root, and the test. */
export type FailingTest = { readonly step: string; readonly file: string; readonly test: string };

/**
 * The tests a failed loop names, read from the sections `pnpm game` prints for each failed step (`---- <step> failed:
 * <command>`, loops/steps.ts finish) and vitest's ` FAIL  <file> > <test>` lines in each; a file is read against the
 * step's `--config` folder, then `yard/`, whichever holds it; a compile step's by the files its errors name. Null when a
 * failed step names neither (an error outside a test): the failure cannot be told by its file.
 */
export function failingTests(out: string, exists: (path: string) => boolean): readonly FailingTest[] | null {
  const text = out.replace(/\x1b\[[0-9;]*m/g, "");
  const sections = text.split(/^---- /m).slice(1).filter((x) => / failed: /.test(x.split("\n")[0]!));
  if (sections.length === 0) return null;
  const found: FailingTest[] = [];
  for (const sec of sections) {
    const head = sec.split("\n")[0]!;
    const step = head.slice(0, head.indexOf(" failed: "));
    const config = /--config\s+(\S+)/.exec(head)?.[1] ?? null;
    const base = config === null ? "" : config.slice(0, config.lastIndexOf("/") + 1);
    const tests = [...sec.matchAll(/^ FAIL\s+(?:\|[^|]+\|\s+)?(\S+\.test\.[cm]?[jt]sx?)(?:\s+>\s+(.*))?$/gm)];
    if (tests.length === 0) {
      // A compile step names no test, but each error names its file, from yard/ (the HW check: the harness's own
      // typecheck red at a merged head opened a fix round of the game, as gap 5's test did).
      const errors = [...new Set([...sec.matchAll(/^(\S+?\.[cm]?[jt]sx?)\(\d+,\d+\): error TS\d+/gm)].map((m) => m[1]!.replace(/^\.\//, "")))];
      if (errors.length === 0) return null;
      for (const file of errors) found.push({ step, file: `yard/${file}`, test: "" });
      continue;
    }
    for (const m of tests) {
      const at = [`${base}${m[1]!}`, m[1]!].map((x) => x.replace(/^\.\//, "")).find((x) => exists(`yard/${x}`)) ?? `${base}${m[1]!}`;
      found.push({ step, file: `yard/${at}`, test: (m[2] ?? "").trim() });
    }
  }
  return found;
}

/**
 * Whether a failing test is the game's own: its file under the game's folders or the lane's declared paths, or its
 * failure naming the game's folder (a test of every game that fails on this one). Any other is a test of the harness
 * or of another game, which no round of this game mends (harness unit HW, gap 5: the third game's T3 end, 2026-12-13,
 * failed `harness/intake/test/apply.test.ts`, a list pinned by hand that another game's row broke, and round 6 opened).
 */
export function testIsGames(t: FailingTest, game: string, declared: readonly string[], changed?: readonly string[]): boolean {
  const own = (f: string): boolean => f.startsWith(`${L.gameDir(game)}/`) || f.startsWith(`${L.gameDocsDir(game)}/`);
  if (own(t.file) || t.test.includes(`games/${game}/`)) return true;
  if (!matchesAny(t.file, declared)) return false;
  // A lane's declared paths hold code every game shares (packages/discover, packages/core): a test there is the stage's
  // only when the stage changed shared code. The sixth game's T3 changed its own folders alone, and the harness's
  // stuck-chunk test (packages/discover) failing under load was read as its and opened a round (harness unit HX).
  return changed === undefined || changed.some((f) => !own(f) && !f.startsWith(`${L.RUNS_DIR}`));
}

/**
 * Records in each lane a stage holds the round now launching, by this machine's clock, once a round (a second launch of
 * the same round, a later part, keeps the first's time). Its end reads it (`processFault`).
 */
export function markRound(a: StageArgs, round: number): void {
  for (const lane of stageOf(a.stage).lanes) {
    const r = L.readRecord(a.repo, a.game, lane);
    if (r === null || r.state !== "held" || r.stage !== a.stage || r.round?.n === round) continue;
    L.writeRecord(a.repo, { ...r, round: { n: round, since: Date.now() } });
  }
}

/** Step 1: what refuses the merge. Writes nothing. */
function refusals(a: StageArgs, c: GameConfig, held: L.Held, lanes: readonly Lane[], runDir: string | null): { faults: Fault[]; checkFiles: readonly string[] } {
  const faults: Fault[] = [];
  const wt = c.worktrees[held.primary];
  const on = currentBranch(wt);
  if (on !== held.branch) faults.push({ code: "lane.branch", path: held.primary, message: `the ${held.primary} lane is on ${on ?? "a detached head"}, not ${held.branch}` });
  if (L.gitTry(wt, ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).code === 0) faults.push({ code: "lane.merging", path: held.primary, message: "the lane is in the middle of a merge" });
  for (const l of lanes)
    for (const f of L.dirtyFiles(c.worktrees[l])) faults.push({ code: "lane.dirty", path: `${l}:${f}`, message: "is not in a checkpoint; each unit's result is committed before its stage ends (2.3)" });
  const roots = Object.fromEntries(lanes.map((l) => [l, c.worktrees[l]]));
  for (const p of processesUnder(Object.values(roots), standingOf(c), held.since)) faults.push(processFault(p, roots, a.game, held.round));
  const head = L.sha(a.repo, `refs/heads/${held.branch}`);
  if (head === null) {
    faults.push({ code: "branch.missing", path: held.branch, message: "the stage's branch is gone" });
    return { faults, checkFiles: [] };
  }
  const g = guard({ repo: a.repo, base: mergeBase(a.repo, c.trunk, head), head, stage: a.stage, game: a.game, lanes });
  faults.push(...g.faults, ...unlistedFaults(runDir, a.stage), ...keptFaults(a.repo, mergeBase(a.repo, c.trunk, head), head, a.stage, a.game, runDir));
  return { faults, checkFiles: g.checkFiles };
}

/** Each distinct loop of the stage's lanes (J1 and F6 hold three lanes and run two loops). */
function loopsOf(c: L.LaneConfig, lanes: readonly Lane[]): readonly L.LoopSpec[] {
  const seen = new Map<string, L.LoopSpec>();
  for (const l of lanes) {
    const loop = L.loopOf(c, l);
    seen.set(loop.cmd.join("\0"), loop);
  }
  return [...seen.values()];
}

/**
 * The bench, read just before a loop (2.5, L86). The loop's own load is the processes in the lanes the stage holds,
 * which before the loop starts is none; everything else on the machine earns a longer budget, the other games' lanes
 * and their measuring jobs as much as load from outside the harness (harness unit HX, gap 1: the sixth game's T3 end
 * read three games' jobs on seven cores as the harness's own, scaled its budget 1.12 times and failed L86). The
 * workload is fixed, so a loop slowed by its own tests earns none.
 */
function benchBefore(c: GameConfig, lanes: readonly Lane[]): Promise<Reading> {
  return bench({ roots: lanes.map((l) => c.worktrees[l]), ...(c.bench ?? {}) });
}

/**
 * The client suite's fault at a stage's end, read with the bench's reading before it: still running at its hard stop on
 * a machine the bench read as loaded at the most a budget is scaled, it is the machine's fault (`machine.loaded`), which
 * holds the stage at its gate and opens no round; any other fault, or the same on a machine with room, is the stage's.
 */
export function clientFaultAt(f: Fault, reading: { readonly capped: boolean; readonly lines: readonly string[]; readonly short?: boolean; readonly memory?: Memory }): Fault {
  if (f.code !== "client.over-budget") return f;
  if (reading.short === true && !reading.capped) return { code: "machine.memory", path: "client suite", message: `${f.message}, on a machine its system reported as short of memory before the suite began (${reading.memory === undefined ? "" : (memoryLine(reading.memory) ?? "")}): the machine's fault, not the stage's` };
  if (!reading.capped) return f;
  return { code: "machine.loaded", path: "client suite", message: `${f.message}, while the bench read the machine as loaded past the most a budget is scaled (${reading.lines.at(-1) ?? ""}): the machine's fault, not the stage's` };
}

const duration = (ms: number): string => (ms < 120_000 ? `${Math.round(ms / 100) / 10} s` : `${Math.round(ms / 60_000)} min`);

const budgetText = (base: number, budget: number): string => (budget === base ? `${base} s` : `${Math.round(budget * 10) / 10} s (${base} s, scaled for the machine's load outside this stage)`);

/** How many times its scaled budget a loop at a stage's end runs before it is stopped (2.5). */
const HARD_STOP = LIMITS["loop.hard-stop"].value;

const hardStopText = (base: number, budget: number): string => `its hard stop of ${Math.round(budget * HARD_STOP * 10) / 10} s, ${HARD_STOP} times its budget of ${budgetText(base, budget)}`;

/**
 * A loop or the client suite that ended past its budget, carried as slow: one open ask to the harness in the run folder,
 * `<stage>-loop-slow` or `<stage>-client-slow`, written once while it is open (asks.ts `askOnce`), naming each slow one.
 * `at`: the end's own time.
 */
export function askSlow(runs: string, a: StageArgs, kind: "loop" | "client", slow: readonly string[], at: string): void {
  const what = `${a.game}'s ${a.stage} end carried as slow, not a fault of the stage's: ${slow.join("; ")}. A loop is stopped only at ${HARD_STOP} times its budget (LIMITS loop.hard-stop), so a slow one that ends green merges. Find what made it slow, its own tests or load the bench before it did not see, and make it fast again or set its budget from a measure.`;
  askOnce(join(runs, a.game), `${a.stage}-${kind}-slow`, { from: "stage end", to: "harness", what, path: "yard/harness/targets.ts", at });
}

/** Whether the game's manifest, as the worktree holds it, names a client. */
/**
 * A loop as a stage's end runs it: on the stage's own game. `pnpm game` typechecks the pack of the game it is given
 * (Y1). `pnpm gfx` draws a game through its client, so a stage of a game with no client yet has nothing of its own for
 * that loop to draw, and the loop is not run: the second game's style stage was refused twice at its end because the
 * loop drew the first game instead, in a lane that held neither its pictures nor its recorded frames (2026-12-08).
 */
export function loopFor(loop: L.LoopSpec, game: string, client: boolean, changedFile?: string): { readonly cmd: readonly string[] } | { readonly skip: string } {
  const name = loop.cmd.join(" ");
  // With the stage's changed files, `pnpm game` runs again alone what failed for the machine (loops/steps.ts).
  if (name === "pnpm game") return { cmd: [...loop.cmd, "--game", game, ...(changedFile === undefined ? [] : ["--stage-changed", changedFile])] };
  if (name === "pnpm gfx") return client ? { cmd: [...loop.cmd, "--game", game] } : { skip: `${game} names no client yet, so the graphics loop has nothing of this game to draw; its pictures are read by the art checks at the gate` };
  return { cmd: loop.cmd };
}

/**
 * Whether the commits from `from` to `to` change only run folders: a run's record, which `advance` commits on the
 * trunk (run-folder.ts) and no loop reads. A stage end whose trunk moved by such a commit alone while its loop ran
 * keeps the loop's pass: two games' advances commit their records while each other's loops run.
 */
export function onlyRunFolders(cwd: string, from: string, to: string): boolean {
  const r = L.gitTry(cwd, ["diff", "--name-only", "--no-renames", from, to]);
  return r.code === 0 && r.out.split("\n").filter(Boolean).every((f) => f.startsWith(L.RUNS_DIR));
}

/**
 * After a loop at a stage's end, whatever it ran or however it ended: a loop commits nothing, and the lane was clean
 * and held no process of the stage's before it ran (step 1). So a process working in the lane that started since the
 * loop did is the loop's, which escaped its group (a browser the graphics loop's runner starts makes a group of its
 * own and outlives a loop killed at its budget): it is stopped. A tracked file the loop changed is written back as the
 * merged head holds it, and a file it wrote that git does not ignore is removed (the first game's client build rewrote
 * its audio credits and manifest with the day's date in a fresh lane, 2026-12-08). Each is named in the end's lines.
 */
async function afterLoop(c: GameConfig, lanes: readonly Lane[], wt: string, began: number, what: string, lines: string[]): Promise<void> {
  const roots0 = lanes.map((l) => c.worktrees[l]);
  // A preview the session started while the loop ran is not the loop's: it is left alone, and named at the next end.
  const left = processesUnder(roots0, standingOf(c), began).filter((p) => previewOutside(p, roots0) === null);
  if (left.length > 0) {
    await reapGroups(left.map((p) => p.pid));
    const roots = Object.fromEntries(lanes.map((l) => [l, c.worktrees[l]]));
    lines.push(`${what}: stopped ${left.length} process${left.length > 1 ? "es" : ""} the loop left in the lane (the first: ${plain(left[0]!.command, roots)})`);
  }
  const restored: string[] = [];
  const removed: string[] = [];
  for (const l of L.git(wt, ["status", "--porcelain=v1", "--untracked-files=all", "--no-renames"]).split("\n").filter((x) => x.trim() !== "")) {
    const path = l.slice(3).replace(/^"(.*)"$/, "$1");
    if (l.startsWith("??")) {
      rmSync(join(wt, path), { force: true });
      removed.push(path);
      continue;
    }
    const blob = L.blobAt(wt, "HEAD", path);
    if (blob === null) continue; // staged as new by the loop: left for the next start's refusal to name
    mkdirSync(dirname(join(wt, path)), { recursive: true });
    writeFileSync(join(wt, path), blob);
    restored.push(path);
  }
  if (restored.length > 0) lines.push(`${what}: wrote back ${restored.length} tracked file${restored.length > 1 ? "s" : ""} the loop changed, as the merged head holds them (${restored.slice(0, 3).join(", ")}${restored.length > 3 ? ", ..." : ""})`);
  if (removed.length > 0) lines.push(`${what}: removed ${removed.length} file${removed.length > 1 ? "s" : ""} the loop wrote that git does not ignore (${removed.slice(0, 3).join(", ")}${removed.length > 3 ? ", ..." : ""})`);
}

/**
 * Step 2's loop, and for a harness: stage selftest and backtest where they exist. A fault, or null when green; what ended
 * green past its budget is added to `slow`, which the end asks the harness about once it merged (endStage).
 */
async function runLoops(a: StageArgs, c: GameConfig, lanes: readonly Lane[], wt: string, head: string, runs: string | null, lines: string[], slow: { loop: string[]; client: string[] }): Promise<Fault | null> {
  const cwd = join(wt, "yard");
  // What the stage changed, from the repository's root: `pnpm game` runs again alone a failing file not among them.
  const changed = L.gitTry(wt, ["diff", "--name-only", "--no-renames", mergeBase(a.repo, c.trunk, head), head]).out.split("\n").filter(Boolean);
  const changedFile = `${leftFile(a, "ending").replace(/\.pid$/, "")}.changed`;
  mkdirSync(dirname(changedFile), { recursive: true });
  writeFileSync(changedFile, `${changed.join("\n")}\n`);
  for (const loop of loopsOf(c, lanes)) {
    const run = loopFor(loop, a.game, hasClient(wt, a.game), changedFile);
    if ("skip" in run) {
      lines.push(`${loop.what}: not run: ${run.skip}`);
      continue;
    }
    const capMs = c.lockWaitCap === undefined ? WAIT_CAP_MS : c.lockWaitCap * 1000;
    // A loop still running at its hard stop on a machine the bench did not read as at fault is read once more before
    // anything is said of the stage (harness unit HX, gap 1): the sixth game's T3 and T4 ends ran past theirs behind
    // other games' measuring jobs and each opened a round. Its second reading has its own bench, and the stage end's
    // lock claims. Kept at the hard stop: load that rose during the first run (the bench missed it) reads now, as the
    // machine's fault, or has passed and lets the loop end; a second run costs machine time where its fault costs a round.
    let reading: Reading | null = null;
    let budget = loop.budget;
    let r: Awaited<ReturnType<typeof runRecorded>> | null = null;
    for (let reads = 1; reads <= 2; reads++) {
      reading = await benchBefore(c, lanes);
      lines.push(...reading.lines.map((l) => `${loop.what}${reads > 1 ? " (read again)" : ""}: ${l}`));
      budget = L.scaledBudget(loop.budget, reading.scale);
      const began = Date.now();
      r = await runRecorded(leftFile(a, "ending"), run.cmd, cwd, budget * 1000, { capMs, stopMs: budget * HARD_STOP * 1000 });
      await afterLoop(c, lanes, wt, began, loop.what, lines);
      if (!r.hung || reading.capped || reading.short === true) break;
      if (reads === 1) lines.push(`${loop.what}: ran past ${hardStopText(loop.budget, budget)}, on a machine the bench did not read as loaded past its cap; read once more`);
    }
    reading = reading!;
    r = r!;
    const waited =
      (r.waited >= 1000 ? `, with ${Math.round(r.waited / 100) / 10} s more spent waiting for the machine's worker lock, which the budget does not count` : "") +
      (r.thin > 1 ? `, the budget stretched ${Math.round(r.thin * 100) / 100} times for a step that ran on that many times fewer workers than it asked for` : "") +
      (r.alone >= 1000 ? `, with ${Math.round(r.alone / 100) / 10} s more spent running failed tests again alone, which the budget does not count` : "");
    if (r.hung) {
      const over = `${loop.what} ran at the merged head past ${hardStopText(loop.budget, budget)}${waited}, and was stopped`;
      if (reading.capped) return { code: "machine.loaded", path: loop.what, message: `${over}, while the bench read the machine as loaded past the most a budget is scaled (${reading.lines.at(-1) ?? ""}): the machine's fault, not the stage's` };
      if (reading.short) return { code: "machine.memory", path: loop.what, message: `${over}, on a machine its system reported as short of memory before the loop began (${memoryLine(reading.memory) ?? ""}): the machine's fault, not the stage's` };
      if (r.waitedAll > capMs) return { code: "machine.lock-wait", path: loop.what, message: `${over}, after waiting ${duration(r.waitedAll)} for the machine's worker lock, past the ${duration(capMs)} a budget forgives: the machine's fault, not the stage's` };
      // Twice at its hard stop, the second time on fewer workers than it asked for: the lock did not grant them.
      if (r.thin > 1) return { code: "machine.lock-grant", path: loop.what, message: `${over}, read twice, and the second time a step still ran on ${Math.round(r.thin * 100) / 100} times fewer workers than it asked for, which the worker lock did not grant: the machine's fault, not the stage's` };
      return { code: "loop.over-budget", path: loop.what, message: `${over}, read twice (L86)` };
    }
    if (r.code === LOOP_MACHINE_EXIT) {
      const said = loopSaid(r, `${leftFile(a, "ending").replace(/\.pid$/, "")}.${loop.what.replace(/[^a-z0-9]+/gi, "-")}.log`);
      return { code: "machine.worker-signal", path: loop.what, message: `${loop.what} failed at the merged head only for the machine: a test worker killed by a signal, and again when its step ran alone, with no test failing (${said}): the machine's fault, not the stage's` };
    }
    if (r.code !== 0) {
      const said = loopSaid(r, `${leftFile(a, "ending").replace(/\.pid$/, "")}.${loop.what.replace(/[^a-z0-9]+/gi, "-")}.log`);
      // A failing test that is not this game's (the harness's, another game's) is no round's work: the end holds with the
      // test named (advance: TEST_HOLD), and spends no round. One of the game's own among them is a fix round's, as before.
      const failing = failingTests(r.out, (p) => existsSync(join(wt, p)));
      if (failing !== null && failing.length > 0 && !L.isHarnessStage(a.stage)) {
        const declared = declaredPaths(a.repo, head, a.stage, a.game, lanes);
        if (failing.every((t) => !testIsGames(t, a.game, declared, changed)))
          return { code: "harness.test-failing", path: failing[0]!.file, message: `${loop.what} failed at the merged head on ${failing.length === 1 ? "a test" : `${failing.length} tests`} that ${failing.length === 1 ? "is" : "are"} not ${a.game}'s, outside its folders and its lanes' paths: ${failing.slice(0, 4).map((t) => `${t.file}${t.test ? ` > ${t.test}` : ""} (${t.step})`).join("; ")}${failing.length > 4 ? `; and ${failing.length - 4} more` : ""}. It is mended on the trunk, not in this stage (${said})` };
      }
      return { code: "loop.failed", path: loop.what, message: `${loop.what} failed at the merged head (exit ${r.code}): ${said}` };
    }
    const green = `green in ${Math.round((r.ms - r.waited) / 100) / 10} s at ${head.slice(0, 12)}`;
    // 2026-12-17 (BRIEF 5.47, the owner, 2026-12-15): a green loop past its budget is carried, not a failed end.
    if (r.past) {
      const past = `${green}, past its budget of ${budgetText(loop.budget, budget)}${waited}`;
      lines.push(`${loop.what}: ${past}: carried as slow, not a fault of the stage's`);
      slow.loop.push(`${loop.what} ${past}`);
    } else lines.push(`${loop.what}: ${green}, within ${budgetText(loop.budget, budget)}${waited}`);
  }
  // The game's client, when the merge changes the game's rules and no loop of the stage's lanes ran it (client-suite.ts).
  const trunkAt = L.sha(a.repo, c.trunk);
  if (!L.isHarnessStage(a.stage) && trunkAt !== null) {
    const began = Date.now();
    const gfx = loopsOf(c, lanes).some((l) => l.cmd.join(" ") === "pnpm gfx");
    // Its time is a loop's: scaled for load from outside the harness as a loop's budget is, ended past it it is carried
    // as slow, and still running at its hard stop on a machine loaded at the bench's cap the fault is the machine's (the
    // second game's rules stage, 2026-12-12: its client's 385 tests passed in 466 s at a load of 44 to 71 on 16 cores,
    // and its end was refused at a flat 120 s, which opened a fix round with nothing to fix).
    const reading = await benchBefore(c, lanes);
    const base = c.clientBudget ?? LIMITS["loop.game"].value;
    const limit = L.scaledBudget(base, reading.scale);
    // A stage whose paths hold the client (guard.ts `heldClient`: the pool's, where the client is the game's own) mends
    // its own red there: only a stage that cannot write the client carries it on.
    const manifest = join(wt, L.gameDir(a.game), "game.json");
    const writes = lanes.includes("graphics") || heldClient(a.stage, a.game, lanes, existsSync(manifest) ? readFileSync(manifest, "utf8") : null) !== null || runs === null;
    const cl = await clientAtEnd({ wt, game: a.game, trunk: trunkAt, gfx, writes, report: join(L.yardDir(a.repo), "client-suite", a.game, `${a.stage.replace(":", "-")}.json`), limitMs: limit * 1000, hardStop: HARD_STOP });
    if (cl.lines.length > 0 || cl.fault !== null) await afterLoop(c, lanes, wt, began, "client suite", lines);
    lines.push(...cl.lines);
    if (cl.fault !== null) return clientFaultAt(cl.fault, reading);
    if (cl.slow !== undefined) slow.client.push(`the ${a.game} client's typecheck and suite ran ${Math.round(cl.slow / 100) / 10} s at the merged head, past their limit of ${budgetText(base, limit)}`);
    if (cl.carried !== undefined && runs !== null) {
      const carried = carryClientRed(join(runs, a.game), a.game, a.stage, cl.carried, new Date().toISOString());
      if (carried === null) return { code: "client.red", path: a.game, message: `the ${a.game} client is red where the trunk's rules leave it green (${cl.carried.length} lines), and no later stage draws the game to mend it` };
      lines.push(`the client's red is carried as ${carried.note.id}, placed at ${carried.stage}`);
    }
  }
  if (L.isHarnessStage(a.stage)) {
    for (const cmd of ["selftest", "backtest"]) {
      if (!existsSync(join(cwd, "harness", "cmd", `${cmd}.ts`))) {
        lines.push(`${cmd}: not built yet (K1); it runs after every harness: stage once it is`);
        continue;
      }
      const began = Date.now();
      const r = await runTimed(process.execPath, ["harness/bin/yard.ts", cmd], cwd, LIMITS["loop.soak"].value * 60_000);
      await afterLoop(c, lanes, wt, began, `yard ${cmd}`, lines);
      if (r.hung || r.code !== 0) return { code: "loop.failed", path: cmd, message: `yard ${cmd} ${r.hung ? "ran past its budget" : `failed (exit ${r.code})`} after a harness: stage: ${tail(r.err || r.out)}` };
      lines.push(`${cmd}: green`);
    }
  }
  const left = L.dirtyFiles(wt);
  if (left.length > 0) lines.push(`the loop left ${left.length} file${left.length > 1 ? "s" : ""} staged in the lane that the merged head does not hold (${left.slice(0, 3).join(", ")}); the next stage start refuses the lane until they are committed or removed`);
  return null;
}

/** What one pass at the trunk came to. `merged`: the trunk holds the stage's head. */
type Step =
  | { readonly kind: "done"; readonly merged: string; readonly pushed: boolean | null }
  | { readonly kind: "moved" }
  | { readonly kind: "rejected"; readonly message: string }
  | { readonly kind: "fault"; readonly fault: Fault; readonly merged: string | null };

/**
 * Fetches the remote's trunk, then merges the trunk and the remote's trunk into the lane's worktree `wt`, each under
 * the end's own subject (`trunkMergeSubject`), so what runs in the lane next runs the harness the trunk holds now.
 * Returns null, or the conflict as a fault with the merge undone and the lane as it was. `skipRunFolders`: a trunk
 * that holds nothing the lane lacks but run folders is not merged (`trunkIntoHeld`); a stage's end merges it all.
 */
async function trunkIntoLane(a: StageArgs, c: GameConfig, wt: string, limit: number, lines: string[], skipRunFolders = false): Promise<Fault | null> {
  const before = L.sha(wt, "HEAD");
  const fault = await mergeTrunkInto(a, c, wt, limit, lines, skipRunFolders);
  if (fault !== null) return fault;
  return installAfterMerge(c, wt, before, lines);
}

/** The files whose change means a lane's installed packages no longer fit its tree. */
const PACKAGE_FILES = ["yard/pnpm-lock.yaml", "yard/pnpm-workspace.yaml", ":(glob)yard/**/package.json"];

/** Whether a package file differs between two commits of a lane. */
export function packagesMoved(wt: string, from: string, to: string): boolean {
  return L.gitTry(wt, ["diff", "--name-only", from, to, "--", ...PACKAGE_FILES]).out.trim() !== "";
}

/**
 * Installs the lane's packages when the merge moved a package file. A lane's `node_modules` is its own and no merge
 * touches it: on 2026-12-09 the second game's mechanic stage was refused at its end twice because the trunk had gained
 * a workspace package (the client shell) and the lane's loop could not resolve its imports.
 */
async function installAfterMerge(c: L.LaneConfig, wt: string, before: string | null, lines: string[]): Promise<Fault | null> {
  const after = L.sha(wt, "HEAD");
  const cmd = L.installCommand(c);
  // A lane whose installed packages are not its lockfile's is installed too, merge or none (T1-lane-deps, 2026-12-10).
  const moved = before !== null && after !== null && before !== after && packagesMoved(wt, before, after);
  if (cmd === null || (!moved && !L.packagesStale(wt))) return null;
  const r = await runTimed(cmd[0]!, cmd.slice(1), join(wt, "yard"), 15 * 60_000);
  if (r.hung || r.code !== 0) return { code: "lane.install", path: cmd.join(" "), message: `the merge moved the lane's package files and ${cmd.join(" ")} ${r.hung ? "ran past 15 min" : `failed (exit ${r.code})`}: ${tail(r.err || r.out)}` };
  lines.push(`the merge moved the lane's package files: ${cmd.join(" ")} ran in ${Math.round(r.ms / 100) / 10} s`);
  return null;
}

async function mergeTrunkInto(a: StageArgs, c: GameConfig, wt: string, limit: number, lines: string[], skipRunFolders: boolean): Promise<Fault | null> {
  if (c.remote !== null) {
    const f = await fetchTrunk(wt, c.remote, c.trunk, limit);
    if (!f.ok) lines.push(`${f.code}: ${f.message}; merging what is here`);
  }
  for (const rev of [c.trunk, ...(c.remote !== null ? [`refs/remotes/${c.remote}/${c.trunk}`] : [])]) {
    const s = L.sha(wt, rev);
    if (s === null || L.isAncestor(wt, s, "HEAD")) continue;
    if (skipRunFolders) {
      const base = L.gitTry(wt, ["merge-base", "HEAD", s]);
      if (base.code === 0 && onlyRunFolders(wt, base.out.trim(), s)) continue;
    }
    const m = L.gitTry(wt, ["merge", "--no-ff", "--no-edit", "-m", trunkMergeSubject(a.game, a.stage), s]);
    if (m.code !== 0) {
      const conflicted = L.gitTry(wt, ["diff", "--name-only", "--diff-filter=U"]).out.split("\n").filter(Boolean);
      L.gitTry(wt, ["merge", "--abort"]);
      return { code: "merge.conflict", path: conflicted.join(", ") || rev, message: `merging the trunk into ${a.stage} conflicts; the merge was undone and the lane is as it was` };
    }
    lines.push(`merged ${rev === c.trunk ? "the trunk" : "the remote's trunk"} into the lane`);
  }
  return null;
}

/**
 * What merging the trunk into a held stage's lane came to (`trunkIntoHeld`). `merged`: the lane took it, with the head
 * before and after. `current`: the lane holds the trunk already. `waits`: the lane holds work not committed, or is not
 * on the stage's branch, so it was not touched; each reason names a file or the branch. `conflict`: the merge was
 * undone, and the lane is as it was; the fault names the conflicted files.
 */
export type TrunkIn =
  | { readonly kind: "merged"; readonly from: string; readonly to: string }
  | { readonly kind: "current" }
  | { readonly kind: "waits"; readonly reasons: readonly string[] }
  | { readonly kind: "conflict"; readonly fault: Fault };

/**
 * Merges the trunk, and the remote's trunk, into a held stage's lane under the end's own subject (`trunkMergeSubject`),
 * so what runs in the lane next (a round's agents and job, its gate, a regate) runs the harness the trunk holds now.
 * `advance` calls it before each launch's brief is written, at each gate once the round's work is committed, and at a
 * regate. A lane in a stage of several lanes works in its first; the rest are held clean at the trunk and not merged.
 *
 * A lane that holds files not committed is not touched: they are the work of a round in flight (a part before this one
 * returned, and its work waits for the gate's checkpoint), and a merge is never made over work that is not committed.
 * The round's gate commits that work and then takes the trunk. A merge that conflicts is undone (`git merge --abort`),
 * so no half merge is left, and its fault names the files.
 *
 * A trunk that moved only in run folders is not merged, and the lane reads as holding the trunk: `advance` commits the
 * run's record on the trunk at the end of every pass (run-folder.ts), so merging it made a commit in every ready
 * stage's lane and a journal row at every advance, and a second advance with nothing new was no longer a no-op (the HB
 * check's dry run, 2026-12-08). No lane reads `yard/runs/`; the stage's end merges it with the rest.
 */
export async function trunkIntoHeld(a: StageArgs): Promise<TrunkIn> {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  const wt = c.worktrees[held.primary];
  const reasons: string[] = [];
  const on = currentBranch(wt);
  if (on !== held.branch) reasons.push(`the ${held.primary} lane is on ${on ?? "a detached head"}, not ${held.branch}`);
  if (L.gitTry(wt, ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).code === 0) reasons.push(`the ${held.primary} lane is in the middle of a merge`);
  for (const f of L.dirtyFiles(wt)) reasons.push(`${held.primary}:${f} is not committed`);
  if (reasons.length > 0) return { kind: "waits", reasons };
  const from = L.sha(wt, "HEAD")!;
  const fault = await trunkIntoLane(a, c, wt, c.push?.limit ?? L.PUSH_LIMIT, [], true);
  if (fault !== null) return { kind: "conflict", fault };
  const to = L.sha(wt, "HEAD")!;
  return to === from ? { kind: "current" } : { kind: "merged", from, to };
}

/** Merges the stage into the trunk. See the head of this file for the four steps. */
export async function endStage(a: StageArgs & { readonly runs: string | null }): Promise<EndOut> {
  const began = Date.now();
  const { c, lanes, now } = checked(a);
  const lines: string[] = [];
  const out = (state: EndOut["state"], merged: string | null, pushed: boolean | null, faults: readonly Fault[], checkFiles: readonly string[] = []): EndOut => ({ stage: a.stage, game: a.game, state, merged, pushed, faults, lines, checkFiles });

  const rec = L.readRecord(a.repo, a.game, lanes[0]!);
  if (!holds(rec, a)) {
    const ended = L.readEnded(a.repo, a.game, a.stage);
    if (ended === null) return out("refused", null, null, [{ code: "stage.not-started", path: a.stage, message: `${a.game} ${a.stage} holds no lane and has not ended; \`yard stage start\` first` }]);
    return afterEnded(a, c, ended, lines, out);
  }
  const held = rec;
  const wt = c.worktrees[held.primary];
  const runDir = a.runs === null ? null : join(a.runs, a.game);

  // 1. Refuse. A loop or a play copy's rebuild an end left running when its advance was killed is the end's own: it is
  // stopped first.
  const stopped = await stopLeft(leftFile(a, "ending"), loopsOf(c, lanes).map((l) => l.cmd.slice(1).join(" ") || l.cmd[0]!), `the loop of ${a.stage}`);
  if (stopped !== null) lines.push(stopped);
  const started = startedDir(L.yardDir(a.repo), a.game, a.stage);
  const left = records(started).length === 0 ? null : await reapStage({ roots: [], recorded: [started] });
  if (left !== null && left.stopped.length > 0) lines.push(`stopped ${left.stopped.length} process${left.stopped.length > 1 ? "es" : ""} a killed stage end left running (${[...new Set(left.stopped.map((p) => p.why))].join("; ")})`);
  const r1 = refusals(a, c, held, lanes, runDir);
  if (r1.faults.length > 0) return out("refused", null, null, r1.faults, r1.checkFiles);
  lines.push(`${a.stage}: its diff stays in its paths${r1.checkFiles.length ? `, and changes ${r1.checkFiles.length} check file${r1.checkFiles.length > 1 ? "s" : ""} (a harness: stage)` : ""}; the lane is clean; no process is left`);

  const limit = c.push?.limit ?? L.PUSH_LIMIT;
  const tries = c.push?.tries ?? L.PUSH_TRIES;
  let done: { readonly merged: string; readonly pushed: boolean | null; readonly fault: Fault | null } | null = null;
  let slow: { loop: string[]; client: string[] } = { loop: [], client: [] };
  for (let attempt = 1; done === null; attempt++) {
    if (attempt > tries + 2) return out("failed", null, null, [{ code: "trunk.busy", path: c.trunk, message: `the trunk moved under ${a.stage} ${attempt - 1} times while it merged` }]);
    // 2. Fetch; merge the trunk, and the remote's trunk, into the lane; the loop at the merged head.
    const merged = await trunkIntoLane(a, c, wt, limit, lines);
    if (merged !== null) return out("failed", null, null, [merged]);
    const head = L.sha(wt, "HEAD")!;
    const now1 = L.readRecord(a.repo, a.game, lanes[0]!);
    const looped = now1?.state === "held" ? now1.looped : undefined;
    if (looped === head) lines.push(`the loop passed at ${head.slice(0, 12)} already`);
    else if (looped !== undefined && onlyRunFolders(wt, looped, head))
      lines.push(`the loop passed at ${looped.slice(0, 12)}; the trunk merged since changed only run folders (${L.RUNS_DIR}), which no loop reads`);
    else {
      slow = { loop: [], client: [] };
      const f = await runLoops(a, c, lanes, wt, head, a.runs, lines, slow);
      if (f !== null) return out("failed", null, null, [f], r1.checkFiles);
      L.writeRecord(a.repo, { ...held, looped: head });
    }

    // 3. The trunk, under the local lock; then the push.
    const step: Step = await underTrunkLock(a.repo, async (): Promise<Step> => {
      const trunk = L.sha(a.repo, c.trunk)!;
      if (!L.isAncestor(a.repo, trunk, head)) return { kind: "moved" };
      const ff = fastForward(a.repo, c.trunk, trunk, head);
      if (ff !== null) return { kind: "fault", fault: ff, merged: null };
      L.writeEnded(a.repo, { stage: a.stage, game: a.game, lanes, branch: held.branch, merged: head, pushed: false, ended: now });
      if (c.remote === null) return { kind: "done", merged: head, pushed: null };
      const p = await pushWithRenewal(a.repo, c, limit);
      if (p === null) {
        L.writeEnded(a.repo, { stage: a.stage, game: a.game, lanes, branch: held.branch, merged: head, pushed: true, ended: now });
        return { kind: "done", merged: head, pushed: true };
      }
      if (p.code === "push.rejected" && attempt < tries) return { kind: "rejected", message: p.message };
      return { kind: "fault", fault: p, merged: head };
    });
    if (step.kind === "moved") {
      lines.push("the trunk moved while the loop ran; merging it again");
      continue;
    }
    if (step.kind === "rejected") {
      lines.push(`push rejected (try ${attempt} of ${tries}): ${step.message}; fetching, merging and trying again`);
      continue;
    }
    if (step.kind === "fault" && step.merged === null) return out("failed", null, null, [step.fault], r1.checkFiles);
    done = step.kind === "done" ? { merged: step.merged, pushed: step.pushed, fault: null } : { merged: step.merged!, pushed: false, fault: step.fault };
  }
  const { merged, pushed, fault } = done;
  // Asked once the trunk holds the stage: an end that fails after its loops carried nothing.
  if (a.runs !== null) for (const kind of ["loop", "client"] as const) if (slow[kind].length > 0) askSlow(a.runs, a, kind, slow[kind], now);
  lines.push(`the trunk is at ${merged.slice(0, 12)}${pushed === true ? `, pushed to ${c.remote}` : pushed === null ? " (no remote)" : `; the push is pending (${fault?.code}): \`yard stage end\` run again, or the next stage end, pushes it`}`);

  // 4. The lanes follow the trunk; the play copy of a stop, built while the lane holds the merged tree; reap; the
  // branch is done.
  for (const l of lanes) L.git(c.worktrees[l], ["switch", "--detach", merged]);
  await afterMerge(a, c, lanes, merged, runDir, lines, began, held.base);
  L.git(wt, ["branch", "-d", held.branch]);
  for (const l of lanes) L.writeRecord(a.repo, { state: "free", lane: l, game: a.game, worktree: c.worktrees[l], last: { stage: a.stage, game: a.game, merged, ended: now } });
  return out("merged", merged, pushed, fault ? [fault] : [], r1.checkFiles);
}

/** A push of the trunk, renewing the art store's token first when it carries pictures. Null when it reached the remote. */
async function pushWithRenewal(repo: string, c: L.LaneConfig, limit: number): Promise<Fault | null> {
  if (c.remote === null) return null;
  if (picturesToPush(repo, c.remote, c.trunk).length > 0) {
    const r = await renewToken(c.renew === undefined ? defaultRenew(repo, c.remote) : c.renew, repo, limit);
    if (!r.ok) return { code: r.code, path: c.remote, message: r.message };
  }
  const p = await pushTrunk(repo, c.remote, c.trunk, limit);
  return p.ok ? null : { code: p.code, path: c.remote, message: p.message };
}

/** Step 4. `began`: when the end started; what it left in the lane is reaped (its loop and the play copy run in groups
 * of their own, which end with them, so this finds only what escaped them). The copy's build records its process id
 * while it runs (reap.ts), so an end killed during it leaves a record the next end of the stage stops it by. A stage
 * a stop's page needs (the slice, the join, the shelf) leaves that stop's play copy (play-copy.ts), built in the lane
 * that holds the graphics lane's cones, or in its first lane with them added when its client imports what that lane
 * lacks. */
async function afterMerge(a: StageArgs, c: GameConfig, lanes: readonly Lane[], merged: string, runDir: string | null, lines: string[], began: number, base: string): Promise<void> {
  lines.push(...(await copyInLane(a, c, L.primaryOf(lanes), merged, runDir, base)));
  const roots = lanes.map((l) => c.worktrees[l]);
  const left = processesUnder(roots, standingOf(c), began).filter((p) => previewOutside(p, roots) === null);
  if (left.length > 0) {
    await reap(left);
    lines.push(`reaped ${left.length} process${left.length > 1 ? "es" : ""} the end itself left in the lane`);
  }
  lines.push("sim output: not pruned here; `yard reap output` keeps the last two rounds of each job's chunks (disk.ts)");
}

/**
 * The play copy of the stop whose page needs this stage, built in `lane` at `merged` (play-copy.ts): a lane whose cones
 * lack what the game's client imports takes the graphics lane's first. A game with no client yet has no copy: its stop
 * plays the text game. Any other stage whose merge changed the game's own files (since `base`, where its branch began)
 * builds the newest recorded copy again, so the game is played as it stands without waiting on the next stop's gate
 * (LN382, 2026-12-14: "getting to a playable game quickly and then continuing to iterate"); a lane that lacks what the
 * client imports is not widened for it, and the line names `--build`. No lines for a stage that changed nothing played.
 */
async function copyInLane(a: StageArgs, c: L.LaneConfig & { readonly worktrees: Readonly<Record<Lane, string>> }, lane: Lane, merged: string, runDir: string | null, base: string | null = null): Promise<readonly string[]> {
  const worktree = c.worktrees[lane];
  const own = stopAfter(a.stage);
  const stop = own ?? (base !== null && runDir !== null && playedChanged(worktree, a.game, base, merged) ? newestCopyStop(runDir) : null);
  if (stop === null) return [];
  if (!hasClient(worktree, a.game)) return own === null ? [] : [`no play copy for stop ${stop}: ${a.game} has no client yet, and the stop plays the text game`];
  const lacks = clientImports(worktree, a.game).missing;
  if (own === null && lacks.length > 0) return [`the play copy for stop ${stop} is not built again: the ${lane} lane lacks ${lacks.join(", ")}, which ${a.game}'s client imports; \`pnpm yard play --game ${a.game} --build\` builds the trunk's client as it stands`];
  const widen = lacks.length > 0 ? holdCones(worktree, a.game, "graphics") : null;
  if (widen !== null) return [`the play copy for stop ${stop} is not built: ${widen.message}`];
  const made = await makeCopy({ repo: a.repo, game: a.game, stage: a.stage, stop, lane, worktree, commit: merged, runDir, cmd: copyCommand(c), started: startedDir(L.yardDir(a.repo), a.game, a.stage), now: a.now ?? new Date().toISOString(), limitMs: 30 * 60_000 }, a.repo);
  return made.lines;
}

/** Whether the commits from `base` to `merged` change a file of the game's own folder: what is played. */
const playedChanged = (wt: string, game: string, base: string, merged: string): boolean => L.gitTry(wt, ["diff", "--name-only", base, merged, "--", `${L.gameDir(game)}/`]).out.trim() !== "";

/**
 * `stage copy`: the stop's play copy made again for a stage that ended (its end's build failed, or the copy was removed),
 * in its lane at the commit its end merged, then the lane back where it stood. Refused while the lane holds a stage.
 */
export async function copyStage(a: StageArgs & { readonly runs: string | null }): Promise<Out> {
  const { c, lanes } = checked(a);
  if (stopAfter(a.stage) === null) return { ok: false, faults: [{ code: "copy.no-stop", path: a.stage, message: `no stop's page needs ${a.stage}, so it leaves no play copy` }], lines: [] };
  const ended = L.readEnded(a.repo, a.game, a.stage);
  if (ended === null) return { ok: false, faults: [{ code: "copy.not-ended", path: a.stage, message: `${a.game} ${a.stage} has not ended; its end builds the copy` }], lines: [] };
  const lane = L.primaryOf(lanes);
  const rec = L.readRecord(a.repo, a.game, lane);
  if (rec === null || rec.state === "held") return { ok: false, faults: [{ code: "copy.lane-held", path: lane, message: rec === null ? `${a.game} has no ${lane} lane` : `${a.game}'s ${lane} lane is held by ${rec.stage}; the copy is made once it is free` }], lines: [] };
  const wt = c.worktrees[lane];
  const was = L.sha(wt, "HEAD")!;
  L.git(wt, ["switch", "--detach", ended.merged]);
  try {
    const lines = await copyInLane(a, c, lane, ended.merged, a.runs === null ? null : join(a.runs, a.game));
    return { ok: lines.some((l) => / is built at /.test(l)) || lines.some((l) => /^no play copy for stop/.test(l)), faults: [], lines };
  } finally {
    L.git(wt, ["switch", "--detach", was]);
  }
}

/** `stage end` run again after the stage ended: the same answer, and a pending push tried once more. */
async function afterEnded(a: StageArgs, c: L.LaneConfig, ended: L.Ended, lines: string[], out: (s: EndOut["state"], m: string | null, p: boolean | null, f: readonly Fault[]) => EndOut): Promise<EndOut> {
  if (!L.isAncestor(a.repo, ended.merged, c.trunk)) return out("failed", ended.merged, null, [{ code: "trunk.lost", path: c.trunk, message: `the trunk no longer holds ${ended.merged.slice(0, 12)}, where ${a.stage} ended` }]);
  if (c.remote === null || ended.pushed) {
    lines.push(`${a.stage} ended at ${ended.merged.slice(0, 12)}; nothing is left to do`);
    return out("merged", ended.merged, c.remote === null ? null : true, []);
  }
  const f = await underTrunkLock(a.repo, () => pushWithRenewal(a.repo, c, c.push?.limit ?? L.PUSH_LIMIT));
  if (f === null) {
    L.writeEnded(a.repo, { ...ended, pushed: true });
    lines.push(`${a.stage} ended at ${ended.merged.slice(0, 12)}; the pending push reached ${c.remote}`);
    return out("merged", ended.merged, true, []);
  }
  lines.push(`${a.stage} ended at ${ended.merged.slice(0, 12)}; the push is still pending`);
  return out("merged", ended.merged, false, [f]);
}

/**
 * A stage whose work does not merge (F4's dropped variant, 2.2): its lanes are freed and follow the trunk, and its
 * branch is kept under `yard/<game>/dropped/`, never thrown away. Refuses, like `stage end`, a lane with work not in
 * a checkpoint or a process left in it.
 */
export function dropStage(a: StageArgs): Out {
  const { c, lanes, now } = checked(a);
  const held = heldBy(a, lanes);
  const faults: Fault[] = [];
  for (const l of lanes) for (const f of L.dirtyFiles(c.worktrees[l])) faults.push({ code: "lane.dirty", path: `${l}:${f}`, message: "is not in a checkpoint; a dropped stage's work is kept on its branch, so it is committed first" });
  const roots = Object.fromEntries(lanes.map((l) => [l, c.worktrees[l]]));
  for (const p of processesUnder(Object.values(roots), standingOf(c), held.since)) faults.push(processFault(p, roots, a.game));
  if (faults.length > 0) return { ok: false, faults, lines: [`${a.stage} is not dropped`] };
  const trunk = L.sha(a.repo, c.trunk)!;
  const kept = `yard/${a.game}/dropped/${a.stage.replace(":", "-")}-${now.replace(/[^0-9]/g, "").slice(0, 14)}`;
  for (const l of lanes) L.git(c.worktrees[l], ["switch", "--detach", trunk]);
  if (L.sha(a.repo, `refs/heads/${held.branch}`) !== null) L.git(a.repo, ["branch", "-m", held.branch, kept]);
  for (const l of lanes) L.writeRecord(a.repo, { state: "free", lane: l, game: a.game, worktree: c.worktrees[l], last: null });
  return { ok: true, faults: [], lines: [`${a.stage} is dropped: its lanes follow the trunk at ${trunk.slice(0, 12)}, and its work is kept on ${kept}`] };
}

/**
 * The stage's declared paths as folders and files a checkpoint can take whole: for a stage run by one agent, whose
 * result names no units, the runner checkpoints these.
 */
export function stagePaths(a: StageArgs): readonly string[] {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  const base = mergeBase(a.repo, c.trunk, held.branch);
  return declaredPaths(a.repo, base, a.stage, a.game, lanes, gameLanesIn(c.worktrees[held.primary], a.game))
    .map((g) => g.replace(/\/\*\*$/, ""))
    .filter((p) => !/[*?]/.test(p));
}

/** Every game's lanes, each with its worktree and what holds it; then the spares, where new lanes are made, and the
 * renewal. A game's lane it has not made yet is not listed: its first stage that needs one makes it. */
export function laneLines(repo: string): readonly string[] {
  const c = L.readConfig(repo);
  const state = (w: string): string => {
    const dirty = existsSync(w) ? L.dirtyFiles(w).length : -1;
    return dirty > 0 ? `; ${dirty} uncommitted` : dirty < 0 ? "; its worktree is missing" : "";
  };
  const all = L.everyLane(repo);
  const width = Math.max(5, ...all.map((r) => r.game.length));
  const lanes = all.map((r) => {
    const what = r.state === "held" ? `held by ${r.stage}${r.primary !== r.lane ? ` (works in ${r.primary})` : ` on ${r.branch}`}` : r.last ? `free; last ${r.last.stage}, merged ${r.last.merged.slice(0, 12)}` : "free";
    return `${r.game.padEnd(width)} ${r.lane.padEnd(9)} ${what}${state(r.worktree)}  ${r.worktree}`;
  });
  const spare = L.spares(repo).map((x) => `${"spare".padEnd(width)} ${x.lane.padEnd(9)} free; no game holds it, the first game that needs a lane takes it${state(x.worktree)}  ${x.worktree}`);
  return [
    ...(lanes.length + spare.length === 0 ? ["no game has a lane yet: a game's first stage that needs one makes it"] : [...lanes, ...spare]),
    `made in   ${join(c.folder, "<game>", "<lane>")}${L.isShared(repo) ? " (the shared four are not adopted yet: `pnpm yard stage lanes --adopt`)" : ""}`,
    renewLine(repo, c),
  ];
}

/** Which command renews the art store's write token before a push that carries pictures, and where it comes from. */
function renewLine(repo: string, c: L.LaneConfig): string {
  if (c.remote === null) return "renew     no remote: nothing is pushed";
  if (c.renew === null) return "renew     none (lanes.json says never): a push that carries pictures stays pending";
  if (c.renew !== undefined) return `renew     ${c.renew.join(" ")} (lanes.json)`;
  const d = defaultRenew(repo, c.remote);
  return d === null ? "renew     none: a push that carries pictures stays pending until `--renew \"<command>\"` names one" : `renew     ${d.join(" ")} (the repository's own helper)`;
}

// ---- for the runner: a fault of the machine's ---------------------------------------------------------------------------

/**
 * The faults of a stage's end that are the machine's and not the stage's work: a loop still running at its hard stop
 * while the bench read the machine as loaded at its cap (`machine.loaded`), or on a machine its system reported as short
 * of memory before the loop began (`machine.memory`, 2026-12-12), or past the wait for the worker lock a budget forgives
 * (`machine.lock-wait`), or read twice and on fewer workers than it asked for the second time (`machine.lock-grant`); a
 * test worker killed by a signal again when its step ran alone, with no test failing (`machine.worker-signal`); a lane
 * whose packages did not install after the trunk's merge (`lane.install`); a process in its lane that the stage did not
 * start (`process.foreign`, a preview: `previewOutside`). A fix round would send agents to revise work that was not at
 * fault, so `advance` opens none on an end refused by these alone: the machine's own hold the stage and are read again
 * at the next advance by themselves (MACHINE_HOLD); the rest hold the stage alone, its halt naming the one command that
 * reads the gate again.
 *
 * Not `statedOnly`: a stated line changes no file but moves the lane's head, and a stage held for one waits until it
 * does; stopping a process moves nothing in the lane, so the gate is read again by the regate the halt prints.
 */
export const MACHINE_FAULTS: ReadonlySet<string> = new Set(["machine.loaded", "machine.memory", "machine.lock-wait", "machine.lock-grant", "machine.worker-signal", "lane.install", "process.foreign", "harness.test-failing"]);

/** Whether a stage end said no only for what the session states in a line, changing no file (guard.ts STATED_FAULTS). */
export const statedOnly = (e: Pick<EndOut, "state" | "faults">): boolean => e.state === "refused" && e.faults.length > 0 && e.faults.every((f) => STATED_FAULTS.has(f.code));

/**
 * Whether a stage end said no only because the stage's diff leaves its declared paths (guard.ts `path.outside`): a grant
 * of those paths is missing, not the work. Its checks passed or were carried, since only such a reading reaches the end.
 * `advance` opens no round for it (OUTSIDE_HOLD says why and what it does instead).
 */
export const outsideOnly = (e: Pick<EndOut, "state" | "faults">): boolean => e.state === "refused" && e.faults.length > 0 && e.faults.every((f) => f.code === "path.outside");

/**
 * Of `paths`, those the stage's declared paths would still leave out once its lane takes the trunk as it stands now:
 * read as the end's guard reads them then, the game's lanes and check files at the trunk's head (a grant committed
 * there, or the harness's own, as graph.ts `clientDraws`) and, inside the game's folder, at the stage's head. Empty
 * once every path is granted.
 */
export function ungranted(a: StageArgs, paths: readonly string[]): readonly string[] {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  const trunk = L.sha(a.repo, c.trunk);
  const head = L.sha(a.repo, `refs/heads/${held.branch}`);
  if (trunk === null || head === null) return paths;
  const declared = declaredPaths(a.repo, trunk, a.stage, a.game, lanes, readGameLanes(a.repo, head, a.game));
  return paths.filter((p) => !matchesAny(p, declared));
}

/** Whether a stage end said no for the machine alone: every fault is one of MACHINE_FAULTS. */
export const machineOnly = (e: Pick<EndOut, "state" | "faults">): boolean => e.state !== "merged" && e.faults.length > 0 && e.faults.every((f) => MACHINE_FAULTS.has(f.code));

// ---- for the runner: a stage end that said no reads as a red gate --------------------------------------------------------

/** The ledger row each kind of refusal holds. */
const ROW_OF: readonly (readonly [RegExp, string])[] = [
  [/^process\./, "L83"],
  [/^loop\.over-budget$|^machine\./, "L86"],
  [/^diff\.shrink$/, "P11"],
  [/^pin\./, "L98"],
  [/^lane\.dirty$/, "P12"],
];

/** The id `advance` records a stage end's refusal under, as a gate of its own. */
export const STAGE_END_CHECK = "run.stage-end";

/**
 * The gate's verdict file with the stage end's answer in it. A merged end changes nothing. A refused or failed end
 * adds one blocking gate verdict, `run.stage-end`, whose faults are the end's, so `afterGate` sends them to a fix
 * round like any red gate (2.6). A pending push is not a failure: the next stage end pushes it.
 */
export function withStageEnd(file: VerdictFile | null, e: EndOut): VerdictFile | null {
  if (file === null || e.state === "merged") return file;
  const v: Verdict = {
    check: STAGE_END_CHECK,
    state: "fail",
    examined: 1,
    stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", ...file.machine },
    faults: e.faults.map((f) => ({ code: f.code, path: f.path, message: f.message, row: ROW_OF.find(([re]) => re.test(f.code))?.[1] ?? null, fix: null })),
    evidence: `stage end ${e.state}: ${e.faults.map((f) => f.code).join(", ")}`,
  };
  return { ...file, verdicts: [...file.verdicts, v], classes: { ...file.classes, [STAGE_END_CHECK]: "gate" }, holds: { ...file.holds, [STAGE_END_CHECK]: true }, blocking: [...file.blocking, STAGE_END_CHECK] };
}

/**
 * Whether a gate's verdict file holds its stage end's refusal (`withStageEnd`): the end was read, so its checks let it
 * end. The file is the stage's last written, not a round's: which round wrote it is the journal's to say (advance.ts
 * `regate`).
 */
export const endRefusedIn = (file: VerdictFile): boolean => file.verdicts.some((v) => v.check === STAGE_END_CHECK);

/** The gate's verdict file as its checks left it, `withStageEnd` taken back, so its end can be read again on it. */
export function withoutStageEnd(file: VerdictFile): VerdictFile {
  const { [STAGE_END_CHECK]: _class, ...classes } = file.classes;
  const { [STAGE_END_CHECK]: _holds, ...holds } = file.holds ?? {};
  return { ...file, verdicts: file.verdicts.filter((v) => v.check !== STAGE_END_CHECK), classes, ...(file.holds === undefined ? {} : { holds }), blocking: file.blocking.filter((b) => b !== STAGE_END_CHECK) };
}
