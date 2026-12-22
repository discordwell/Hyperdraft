// A stage's life in its lane (DESIGN 2.3): `stage start` gives it a branch from the trunk in a clean lane; the
// stage's integrator commits a checkpoint at each unit's result; `stage end` merges it into the trunk and pushes.
//
// `stage end` asks one question, can the game be played through, and lands on yes (DESIGN 2.6; the owner, 2026-12-21,
// BRIEF 5.89). Run twice it leaves the same state:
//
//   1. What an end killed with its advance left running is stopped, and so is what the stage left running in its lane
//      (L83); a preview, a shell or an earlier round's process is named and left alone.
//   2. The trunk is fetched and merged into the lane, and the stage's diff is read against it (guard.ts). What only the
//      session can settle (a merge that conflicts, a path its lanes do not hold, a check file, a pin) waits for the
//      session; a key goes back to the stage, and no commit that held it is landed (`asOneCommit`); the rest is advice,
//      named.
//   3. Where the stage changed what a person plays, `yard playable` runs at
//      the merged head. A finding the trunk had before the merge is not this stage's: it lands, and is named.
//   4. The trunk fast-forwards under a local lock, and is pushed. A rejected push is fetched, merged and tried again. A
//      push has a time limit and fault codes of its own (push.ts); before one that carries pictures the art store's token
//      is renewed.
//   5. The stage's lanes move to the trunk; a stop's play copy is built (play-copy.ts); the branch is deleted (it is
//      merged, so `git branch -d` takes it).
//
// The loops, the checks and the measures are not asked here: they read the landed commit after (reading.ts).
//
// `yard advance` drives all of it: `startStage` before a stage's first launch (parking a stage that holds the lane but no
// longer runs), a checkpoint and `endStage` when its round's work is back. An agent finds its lane with `whereStage`
// (`yard stage where`).
//
// Nothing here stashes, resets, cleans or rebases: lanes.ts refuses those for every git call.

import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { type Lane, stageOf } from "../graph.ts";
import { unlistedFaults } from "../brief/late-notes.ts";
import { type Fault, declaredPaths, gameLanesIn, guard, keptFaults, matchesAny, readGameLanes, secretCommits, secretsIn, secretsStaged, unstatedShrinks } from "./guard.ts";
import { ensureLane, holdCones } from "./game-lanes.ts";
import * as L from "./lanes.ts";
import { PIN_STAGE, pinPath, writePin } from "./pin.ts";
import { type Finding, type Playable, isTest } from "./playable.ts";
import { type Proc, plain, previewOutside, processesUnder, reapGroups, standingOf, table } from "./procs.ts";
import { defaultRenew, fetchTrunk, picturesToPush, pushTrunk, renewToken, runTimed } from "./push.ts";
import { reapStage, records, startedDir } from "./reap.ts";
import { clientImports, copyCommand, hasClient, makeCopy, newestCopyStop, stopAfter } from "./play-copy.ts";
import { inTree } from "./reading.ts";
import { NO_INLINE_MEASURE, UNREAD, type VerdictFile } from "./verdict.ts";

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

/** Whether a worktree is in the middle of a merge: someone settles a conflict there. */
const mergeOpen = (wt: string): boolean => L.gitTry(wt, ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).code === 0;

const holds = (r: L.LaneRecord | null, a: StageArgs): r is L.Held => r !== null && r.state === "held" && r.stage === a.stage && r.game === a.game;

// ---- the trunk's lock ----------------------------------------------------------------------------------------------------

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
    if (mergeOpen(w)) faults.push({ code: "lane.merging", path: l, message: `the ${l} lane is in the middle of a merge` });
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
  const base = onBranch || resumes ? L.metTrunk(a.repo, c, branch) : trunk;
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
  // Staging a unit's paths would mark a conflict settled as it stands, its markers in the files.
  if (mergeOpen(wt)) faults.push({ code: "lane.merging", path: held.primary, message: "the lane is in the middle of a merge" });
  const paths = a.paths.map((p) => p.replace(/^\.\//, "").replace(/\/+$/, ""));
  if (paths.length === 0) faults.push({ code: "path.none", path: "", message: "a checkpoint names the unit's paths" });
  const base = L.metTrunk(a.repo, c, held.branch);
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
  // A key in a commit goes to the public remote with the branch, whatever a later commit takes out: it never becomes one.
  const secrets = staged.length === 0 ? [] : secretsStaged(wt, present);
  if (secrets.length > 0) return { ok: false, faults: secrets, lines: [`no checkpoint for ${a.unit}: it holds a key or a token`], commit: null, files: [] };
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
  // stage's end names it among its advice.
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

// ---- the stage's checks, in the lane's worktree -----------------------------------------------------------------------

/**
 * `yard check --stage <id>` run by the lane's own tree (`yard stage gate`): what the stage's reading will say, before it
 * lands. `check` runs that one check instead. `harness` names another harness folder (a scripted registry in a dry run).
 */
export async function gateInLane(a: StageArgs & { readonly runs: string; readonly workers: number; readonly harness?: string | null; readonly check?: string | null; readonly verdicts?: string }): Promise<{ readonly code: number; readonly out: string }> {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  // The page checks import the game's client, which imports what it draws from: a lane that lacks it takes it now.
  for (const l of lanes) {
    const cones = holdCones(c.worktrees[l], a.game, l);
    if (cones !== null) return { code: 2, out: cones.message };
  }
  const what = a.check ? ["--check", a.check] : ["--stage", a.stage, "--record"];
  const args = ["harness/bin/yard.ts", "check", ...what, "--game", a.game, "--runs", a.runs, "--workers", String(a.workers), ...(a.harness ? ["--harness", a.harness] : []), ...(a.verdicts === undefined ? [] : ["--verdicts", a.verdicts])];
  const r = await runTimed(process.execPath, args, join(c.worktrees[held.primary], "yard"), 24 * 3_600_000, { ...process.env, [NO_INLINE_MEASURE]: "1" });
  return { code: r.hung || r.code === null ? 2 : r.code, out: `${r.out}${r.err}` };
}

// ---- what a killed `advance` leaves in a lane ----------------------------------------------------------------------
//
// An end's test runs in the stage's lane, in a process group of its own. When the advance that started it is killed, it
// runs on. So it writes its process id to a file while it runs, and the next end of the stage stops what the file names
// first.

/** Where a stage's end writes its test's process id while it runs, what the test said, and that a check of what must not be public held the stage's commits. */
const endFile = (a: StageArgs, what: "pid" | "json" | "changed" | "private"): string => join(L.yardDir(a.repo), "ending", a.game, `${a.stage.replace(":", "-")}.${what}`);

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

/** The subject of the commit `stage end` makes when it merges the trunk into a stage's lane. */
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
  const not = [since, ...L.trunkRefs(a.repo, c)];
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
  const faults: Fault[] = processesUnder(Object.values(roots), standingOf(c), held.since).filter((p) => isStages(p, Object.values(roots))).map((p) => ({ code: "process.left", path: `pid ${p.pid}`, message: `${plain(p.command, roots)} ${p.where}; a stage closes every process it started (L83)` }));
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

/** What a landing says: where the trunk is, what a person plays of it, and what was seen on the way. */
export type Landed = {
  readonly state: "landed";
  readonly merged: string;
  /** Whether the trunk reached the remote; null when there is no remote. */
  readonly pushed: boolean | null;
  /** Whether the stage changed anything a person plays. */
  readonly played: boolean;
  /** What `yard playable` said at the merged head; null when nothing played changed. */
  readonly playable: Playable | null;
  /** Findings the trunk had before the stage merged: another's, and still in the way of hosting. */
  readonly met: readonly Finding[];
  /** What the diff holds that holds nothing back. */
  readonly advice: readonly Fault[];
  /** What the stage changed, from the repository's root. */
  readonly changed: readonly string[];
};

export type EndOut = { readonly stage: string; readonly game: string; readonly lines: readonly string[] } & (
  | Landed
  | { readonly state: "unplayable"; readonly playable: Playable }
  /** A key, a token or a machine's path in what would go to the public repository: the stage takes it out. */
  | { readonly state: "private"; readonly faults: readonly Fault[] }
  /** Only the session can settle it, a path to grant or a merge of the trunk by hand: no round. */
  | { readonly state: "outside"; readonly faults: readonly Fault[] }
  /** The machine's or the checkout's, not the work's: read again by itself, with no round. */
  | { readonly state: "machine"; readonly faults: readonly Fault[] }
);

const tail = (s: string): string => s.trim().split("\n").slice(-3).join(" ").slice(0, 300);

/** A shell someone has open in the lane: it writes nothing. */
const SHELL = /^-?(?:\/\S+\/)?(?:zsh|bash|fish|sh)(?:\s+-[il]+)*$/;

/**
 * Whether a process found in a stage's lanes is the stage's own to close (L83): not a preview the session serves from
 * outside the lane, not a shell, and not older than the round now ending, by this machine's clock.
 */
function isStages(p: Proc, roots: readonly string[], round: L.Held["round"] = undefined): boolean {
  if (previewOutside(p, roots) !== null || SHELL.test(p.command.trim())) return false;
  return round === undefined || p.age === undefined || p.age <= (Date.now() - round.since) / 1000 + 2;
}

/**
 * Records in each lane a stage holds the round now launching, by this machine's clock, once a round (a second launch of
 * the same round, a later part, keeps the first's time). Its end reads it (`isStages`).
 */
export function markRound(a: StageArgs, round: number): void {
  for (const lane of stageOf(a.stage).lanes) {
    const r = L.readRecord(a.repo, a.game, lane);
    if (r === null || r.state !== "held" || r.stage !== a.stage || r.round?.n === round) continue;
    L.writeRecord(a.repo, { ...r, round: { n: round, since: Date.now() } });
  }
}

/** Step 1: stops what the stage left working in its lanes, and names what is not its own. */
async function closeProcesses(c: GameConfig, held: L.Held, lanes: readonly Lane[], game: string, lines: string[]): Promise<void> {
  const roots = Object.fromEntries(lanes.map((l) => [l, c.worktrees[l]]));
  const all = processesUnder(Object.values(roots), standingOf(c), held.since);
  const own = all.filter((p) => isStages(p, Object.values(roots), held.round));
  if (own.length > 0) {
    await reapGroups(own.map((p) => p.pid));
    lines.push(`stopped ${own.length} process${own.length > 1 ? "es" : ""} the stage left in its lane (the first: ${plain(own[0]!.command, roots)}); a stage closes every process it started (L83)`);
  }
  for (const p of all.filter((x) => !own.includes(x) && !SHELL.test(x.command.trim()))) lines.push(`process ${p.pid} (${plain(p.command, roots)}) ${p.where} and is not the stage's: it runs on. \`kill ${p.pid}\` stops it; \`pnpm yard play --game ${game}\` serves a play copy from outside every lane`);
}

/** What a stage changed that a person plays: the game's files that are no wiki and no test, the shared packages, and what its client imports from outside them (its art). */
export function changesPlayed(worktree: string, game: string, changed: readonly string[]): boolean {
  const own = `${L.gameDir(game)}/`;
  const art = clientImports(worktree, game).outside;
  return changed.some((f) => !isTest(f) && ((f.startsWith(own) && !f.startsWith(`${own}wiki/`)) || f.startsWith("yard/packages/") || art.some((o) => f.startsWith(`${o}/`))));
}

/**
 * Whether the commits from `from` to `to` change only run folders: a run's record, which `advance` commits on the
 * trunk (run-folder.ts) and no test reads. A stage end whose trunk moved by such a commit alone while its game was tried
 * keeps the answer: two games' advances commit their records while each other's ends run.
 */
export function onlyRunFolders(cwd: string, from: string, to: string): boolean {
  const r = L.gitTry(cwd, ["diff", "--name-only", "--no-renames", from, to]);
  return r.code === 0 && r.out.split("\n").filter(Boolean).every((f) => f.startsWith(L.RUNS_DIR));
}

/**
 * After the playable test at a stage's end: it commits nothing, and the lane was clean and held no process of the stage's
 * before it ran. So a process working in the lane that started since is the test's, which escaped its group (a browser
 * makes a group of its own): it is stopped. A tracked file it changed is written back as the merged head holds it, and a
 * file it wrote that git does not ignore is removed (the first game's client build rewrote its audio credits and manifest
 * with the day's date in a fresh lane, 2026-12-08). Each is named in the end's lines.
 */
async function afterTest(c: GameConfig, lanes: readonly Lane[], wt: string, began: number, lines: string[]): Promise<void> {
  const roots = Object.fromEntries(lanes.map((l) => [l, c.worktrees[l]]));
  const left = processesUnder(Object.values(roots), standingOf(c), began).filter((p) => isStages(p, Object.values(roots)));
  if (left.length > 0) {
    await reapGroups(left.map((p) => p.pid));
    lines.push(`stopped ${left.length} process${left.length > 1 ? "es" : ""} the playable test left in the lane (the first: ${plain(left[0]!.command, roots)})`);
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
    if (blob === null) continue; // staged as new by the test: left for the next start's refusal to name
    mkdirSync(dirname(join(wt, path)), { recursive: true });
    writeFileSync(join(wt, path), blob);
    restored.push(path);
  }
  const few = (xs: readonly string[]): string => `${xs.slice(0, 3).join(", ")}${xs.length > 3 ? ", ..." : ""}`;
  if (restored.length > 0) lines.push(`wrote back ${restored.length} tracked file${restored.length > 1 ? "s" : ""} the playable test changed, as the merged head holds them (${few(restored)})`);
  if (removed.length > 0) lines.push(`removed ${removed.length} file${removed.length > 1 ? "s" : ""} the playable test wrote that git does not ignore (${few(removed)})`);
}

/** The most a whole playable test takes: each of its parts is held to a limit of its own (LIMITS playable.part-minutes). */
const TEST_LIMIT_MS = 6 * 3_600_000;

/** `yard playable` in a checkout, by that checkout's own code (or the lanes' config's `playable`). Its process is recorded in `pid` while it runs. */
async function askPlayable(a: StageArgs, c: L.LaneConfig, worktree: string, changed: readonly string[], pid: string): Promise<Playable> {
  const out = `${pid}.out.json`;
  const list = endFile(a, "changed");
  mkdirSync(dirname(pid), { recursive: true });
  rmSync(out, { force: true });
  writeFileSync(list, `${changed.join("\n")}\n`);
  const cmd = [...(c.playable ?? [process.execPath, "harness/bin/yard.ts", "playable"]), "--game", a.game, "--changed", list, "--out", out];
  try {
    const r = await runTimed("/bin/sh", ["-c", 'echo $$ > "$0"; exec "$@"', pid, ...cmd], join(worktree, "yard"), TEST_LIMIT_MS);
    const p = L.readJson<Playable>(out);
    return p ?? { game: a.game, commit: "", seconds: Math.round(r.ms / 1000), findings: [], said: "", advice: [], machine: `yard playable gave no answer (${r.hung ? "stopped at its limit" : `exit ${String(r.code)}`}): ${tail(r.err || r.out)}` };
  } finally {
    rmSync(pid, { force: true });
    rmSync(out, { force: true });
  }
}

/** An answer that lands the stage, kept so an end stopped at the trunk or the push does not ask it twice. One that holds it is asked again. */
type Asked = { readonly head: string; readonly playable: Playable; readonly met: readonly Finding[] };

/**
 * Step 3: whether the game can be played through at the merged head. A finding the trunk had before the stage merged is
 * not the stage's: the trunk is asked the same in a checkout of its own, and what it finds too is `met`.
 */
async function tryGame(a: StageArgs, c: GameConfig, lanes: readonly Lane[], wt: string, head: string, trunk: string, changed: readonly string[], lines: string[]): Promise<Asked> {
  const kept = L.readJson<Asked>(endFile(a, "json"));
  if (kept !== null && (kept.head === head || onlyRunFolders(wt, kept.head, head))) {
    lines.push(`the game was tried at ${kept.head.slice(0, 12)} already`);
    return { ...kept, head };
  }
  const began = Date.now();
  const playable = await askPlayable(a, c, wt, changed, endFile(a, "pid"));
  await afterTest(c, lanes, wt, began, lines);
  let met: readonly Finding[] = [];
  if (playable.findings.length > 0) {
    const before = await inTree({ repo: a.repo, game: a.game, commit: trunk, lane: L.primaryOf(lanes), which: "before" }, (tree) => askPlayable(a, c, tree, [], `${endFile(a, "pid")}.before`));
    const had = "why" in before ? new Set<string>() : new Set(before.done.findings.map((f) => `${f.kind}|${f.where}`));
    met = playable.findings.filter((f) => had.has(`${f.kind}|${f.where}`));
  }
  const asked: Asked = { head, playable, met };
  if (playable.machine === null && met.length === playable.findings.length) L.writeJson(endFile(a, "json"), asked);
  lines.push(`playable at ${head.slice(0, 12)}: ${playable.findings.length === 0 ? (playable.machine === null ? `yes, in ${playable.seconds} s (${playable.said})` : `not answered: ${playable.machine}`) : `${playable.findings.length} finding${playable.findings.length === 1 ? "" : "s"}${met.length > 0 ? `, ${met.length} of them the trunk's before it` : ""}`}`);
  return asked;
}

/** The stage's checks of what must not be public, each run by the lane's own tree at its head. */
async function privateFaults(a: StageArgs & { readonly runs: string; readonly harness?: string | null }, ids: readonly string[]): Promise<{ readonly private: readonly Fault[]; readonly machine: readonly Fault[] }> {
  const found: Fault[] = [];
  const machine: Fault[] = [];
  for (const id of ids) {
    const file = `${endFile(a, "pid")}.${id}.json`;
    rmSync(file, { force: true });
    const r = await gateInLane({ ...a, workers: 2, check: id, verdicts: file });
    const v = L.readJson<VerdictFile>(file)?.verdicts.find((x) => x.check === id);
    rmSync(file, { force: true });
    if (v?.state === "pass") continue;
    // One that could not run has not shown the diff clean, and is the machine's.
    if (v === undefined || (v.faults ?? []).some((f) => UNREAD.has(f.code) || f.code === "check.threw")) machine.push({ code: "machine.private", path: id, message: `${id} could not be read: ${tail(v?.evidence ?? r.out)}` });
    else found.push(...(v.faults ?? []).map((f) => ({ code: id, path: f.path, message: f.message })));
  }
  return { private: found, machine };
}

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
 * touches it: on 2026-12-09 the second game's mechanic stage could not resolve the trunk's new workspace package.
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
  const refs = L.trunkRefs(wt, c).map((rev) => ({ rev, at: L.sha(wt, rev)! }));
  for (const { rev, at: s } of refs) {
    // One the other holds is not merged by itself: a conflict is then settled once, against all there is.
    if (L.isAncestor(wt, s, "HEAD") || refs.some((o) => o.at !== s && L.isAncestor(wt, s, o.at))) continue;
    if (skipRunFolders) {
      const base = L.gitTry(wt, ["merge-base", "HEAD", s]);
      if (base.code === 0 && onlyRunFolders(wt, base.out.trim(), s)) continue;
    }
    const m = L.gitTry(wt, ["merge", "--no-ff", "--no-edit", "-m", trunkMergeSubject(a.game, a.stage), s]);
    if (m.code !== 0) {
      const conflicted = L.gitTry(wt, ["diff", "--name-only", "--diff-filter=U"]).out.split("\n").filter(Boolean);
      L.gitTry(wt, ["merge", "--abort"]);
      return { code: "merge.conflict", path: conflicted.join(", ") || rev, message: `conflicts with the trunk's, and the merge was undone (\`git merge --no-ff -m "${trunkMergeSubject(a.game, a.stage)}" ${rev.replace(/^refs\/remotes\//, "")}\` makes it again, for you to keep both sides' work)` };
    }
    lines.push(`merged ${rev === c.trunk ? "the trunk" : "the remote's trunk"} into the lane`);
  }
  return null;
}

/**
 * What merging the trunk into a held stage's lane came to (`trunkIntoHeld`). `merged`: the lane took it, with the head
 * before and after. `current`: the lane holds the trunk already. `waits`: the lane holds work not committed, or is not
 * on the stage's branch, so it was not touched; each reason names a file or the branch. `conflict`: the lane does not take
 * the trunk until someone puts it right there: the merge conflicts and was undone, and the fault names the files; a merge is
 * open there already; or its packages did not install.
 */
export type TrunkIn =
  | { readonly kind: "merged"; readonly from: string; readonly to: string }
  | { readonly kind: "current" }
  | { readonly kind: "waits"; readonly reasons: readonly string[] }
  | { readonly kind: "conflict"; readonly fault: Fault };

/**
 * Merges the trunk, and the remote's trunk, into a held stage's lane under the end's own subject (`trunkMergeSubject`),
 * so what runs in the lane next (a round's agents and job) runs the harness the trunk holds now. `advance` calls it before
 * each launch's brief is written. A lane in a stage of several lanes works in its first; the rest are held clean at the
 * trunk and not merged.
 *
 * A lane that holds files not committed is not touched: they are the work of a round in flight (a part before this one
 * returned, and its work waits for the end's checkpoint), and a merge is never made over work that is not committed. A
 * merge that conflicts is undone (`git merge --abort`), so no half merge is left, and its fault names the files.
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
  if (mergeOpen(wt)) return { kind: "conflict", fault: { code: "lane.merging", path: held.primary, message: "the lane is in the middle of a merge, to be committed there" } };
  const reasons: string[] = [];
  const on = currentBranch(wt);
  if (on !== held.branch) reasons.push(`the ${held.primary} lane is on ${on ?? "a detached head"}, not ${held.branch}`);
  for (const f of L.dirtyFiles(wt)) reasons.push(`${held.primary}:${f} is not committed`);
  if (reasons.length > 0) return { kind: "waits", reasons };
  const from = L.sha(wt, "HEAD")!;
  const fault = await trunkIntoLane(a, c, wt, c.push?.limit ?? L.PUSH_LIMIT, [], true);
  if (fault !== null) return { kind: "conflict", fault };
  const to = L.sha(wt, "HEAD")!;
  return to === from ? { kind: "current" } : { kind: "merged", from, to };
}

/** What one pass at the trunk came to. `merged`: the trunk holds the stage's head. */
type Step =
  | { readonly kind: "done"; readonly merged: string; readonly pushed: boolean | null }
  | { readonly kind: "moved" }
  | { readonly kind: "rejected"; readonly message: string }
  | { readonly kind: "fault"; readonly fault: Fault; readonly merged: string | null };

export type EndArgs = StageArgs & {
  readonly runs: string | null;
  /** The stage's checks of what must not be public, by id (registry side `private`), run in the lane before it lands. */
  readonly privates?: readonly string[];
  /** Another harness folder for those checks (a scripted registry), or null. */
  readonly harness?: string | null;
};

/** Ends a stage: lands its work when its game can be played through. See the head of this file for the steps. */
export async function endStage(a: EndArgs): Promise<EndOut> {
  const began = Date.now();
  const { c, lanes, now } = checked(a);
  const lines: string[] = [];
  const said = { stage: a.stage, game: a.game, lines };
  const machine = (...faults: Fault[]): EndOut => ({ ...said, state: "machine", faults });

  const rec = L.readRecord(a.repo, a.game, lanes[0]!);
  if (!holds(rec, a)) {
    const ended = L.readEnded(a.repo, a.game, a.stage);
    if (ended === null) return machine({ code: "stage.not-started", path: a.stage, message: `${a.game} ${a.stage} holds no lane and has not ended; \`pnpm yard stage start ${a.stage} --game ${a.game}\` gives it one` });
    return afterEnded(a, c, ended, lines);
  }
  const held = rec;
  const wt = c.worktrees[held.primary];
  const runDir = a.runs === null ? null : join(a.runs, a.game);

  // 1. What a killed end left running, and what the stage did.
  const stopped = await stopLeft(endFile(a, "pid"), [(c.playable ?? ["harness/bin/yard.ts", "playable"]).slice(-2).join(" ")], `the playable test of ${a.stage}`);
  if (stopped !== null) lines.push(stopped);
  const started = startedDir(L.yardDir(a.repo), a.game, a.stage);
  const left = records(started).length === 0 ? null : await reapStage({ roots: [], recorded: [started] });
  if (left !== null && left.stopped.length > 0) lines.push(`stopped ${left.stopped.length} process${left.stopped.length > 1 ? "es" : ""} a killed stage end left running (${[...new Set(left.stopped.map((p) => p.why))].join("; ")})`);
  await closeProcesses(c, held, lanes, a.game, lines);

  // 2. The lane as its round left it.
  const on = currentBranch(wt);
  if (on !== held.branch) return machine({ code: "lane.branch", path: held.primary, message: `the ${held.primary} lane is on ${on ?? "a detached head"}, not ${held.branch}` });
  if (mergeOpen(wt)) return machine({ code: "lane.merging", path: held.primary, message: "the lane is in the middle of a merge" });
  const dirty: Fault[] = lanes.flatMap((l) => L.dirtyFiles(c.worktrees[l]).map((f) => ({ code: "lane.dirty", path: `${l}:${f}`, message: "is not in a checkpoint, so it is outside the stage's paths or was written after its round was committed" })));
  if (dirty.length > 0) return { ...said, state: "outside", faults: dirty };

  const limit = c.push?.limit ?? L.PUSH_LIMIT;
  const tries = c.push?.tries ?? L.PUSH_TRIES;
  // Read once, at the first merge: after a rejected push the local trunk holds the stage's own commits, and no diff shows them.
  let own: { readonly changed: readonly string[]; readonly advice: readonly Fault[] } | null = null;
  for (let attempt = 1; ; attempt++) {
    if (attempt > tries + 2) return machine({ code: "trunk.busy", path: c.trunk, message: `the trunk moved under ${a.stage} ${attempt - 1} times while it merged` });
    // 3. The trunk into the lane, with any path it has granted since; the stage's diff; the game, tried at the merged head.
    const trunkBefore = L.sha(a.repo, c.trunk)!;
    const fault = await trunkIntoLane(a, c, wt, limit, lines);
    if (fault !== null && fault.code !== "merge.conflict") return machine(fault);
    let head = L.sha(wt, "HEAD")!;
    if (fault !== null) {
      // The session is asked once: with the merge, for every path of the stage's it must grant.
      const outside = own === null ? guard({ repo: a.repo, base: L.metTrunk(a.repo, c, head), head, stage: a.stage, game: a.game, lanes }).outside : [];
      return { ...said, state: "outside", faults: [fault, ...outside] };
    }
    if (own === null) {
      const base = L.metTrunk(a.repo, c, head);
      const diff = guard({ repo: a.repo, base, head, stage: a.stage, game: a.game, lanes });
      if (diff.outside.length > 0) return { ...said, state: "outside", faults: diff.outside };
      if (diff.private.length > 0) return { ...said, state: "private", faults: diff.private };
      if (diff.checkFiles.length > 0) lines.push(`${a.stage} changes ${diff.checkFiles.length} check file${diff.checkFiles.length > 1 ? "s" : ""} (a harness: stage)`);
      own = { changed: diff.changed, advice: [...diff.advice, ...keptFaults(a.repo, base, head, a.stage, a.game, runDir), ...unlistedFaults(runDir, a.stage)] };
      head = asOneCommit(a, c, held.branch, base, head, lines);
    }
    const { changed, advice } = own;
    // What the client draws from outside the yard, as the merged tree names it: the game does not build without it.
    const cones = holdCones(wt, a.game, held.primary);
    if (cones !== null) return machine(cones);
    const played = changesPlayed(wt, a.game, changed);
    const asked = played ? await tryGame(a, c, lanes, wt, head, trunkBefore, changed, lines) : null;
    if (asked !== null) {
      const its = asked.playable.findings.filter((f) => !asked.met.some((m) => m.kind === f.kind && m.where === f.where));
      if (its.length > 0) return { ...said, state: "unplayable", playable: { ...asked.playable, findings: its } };
      if (asked.playable.machine !== null) return machine({ code: "machine.playable", path: a.game, message: `whether the game can be played through was not answered: ${asked.playable.machine}` });
    } else lines.push(`${a.stage} changed nothing a person plays, so the game is not tried`);
    if (a.runs !== null && (a.privates ?? []).length > 0) {
      const p = await privateFaults({ ...a, runs: a.runs }, a.privates!);
      if (p.private.length > 0) {
        // What a check reads is no key a commit is searched for: that these commits hold it is kept until the stage lands.
        L.writeJson(endFile(a, "private"), { at: now });
        return { ...said, state: "private", faults: p.private };
      }
      if (p.machine.length > 0) return machine(...p.machine);
    }

    // 4. The trunk, under the local lock; then the push.
    const landed = (pushed: boolean | null): Landed => ({ state: "landed", merged: head, pushed, played, playable: asked?.playable ?? null, met: asked?.met ?? [], advice, changed });
    const record = (pushed: boolean): void => L.writeEnded(a.repo, { stage: a.stage, game: a.game, lanes, branch: held.branch, merged: head, pushed, ended: now, said: landed(pushed) });
    const step: Step = await underTrunkLock(a.repo, async (): Promise<Step> => {
      const trunk = L.sha(a.repo, c.trunk)!;
      if (!L.isAncestor(a.repo, trunk, head)) return { kind: "moved" };
      const ff = fastForward(a.repo, c.trunk, trunk, head);
      if (ff !== null) return { kind: "fault", fault: ff, merged: null };
      record(false);
      if (c.remote === null) return { kind: "done", merged: head, pushed: null };
      const p = await pushWithRenewal(a.repo, c, limit);
      if (p === null) {
        record(true);
        return { kind: "done", merged: head, pushed: true };
      }
      if (p.code === "push.rejected" && attempt < tries) return { kind: "rejected", message: p.message };
      return { kind: "fault", fault: p, merged: head };
    });
    if (step.kind === "moved") {
      lines.push("the trunk moved while the game was tried; merging it again");
      continue;
    }
    if (step.kind === "rejected") {
      lines.push(`push rejected (try ${attempt} of ${tries}): ${step.message}; fetching, merging and trying again`);
      continue;
    }
    if (step.kind === "fault" && step.merged === null) return machine(step.fault);
    const pushed = step.kind === "done" ? step.pushed : false;
    lines.push(`the trunk is at ${head.slice(0, 12)}${pushed === true ? `, pushed to ${c.remote}` : pushed === null ? " (no remote)" : `; the push is pending (${step.kind === "fault" ? `${step.fault.code}: ${step.fault.message}` : ""}); the next stage end pushes it`}`);

    // 5. The lanes follow the trunk; the play copy of a stop, built while the lane holds the merged tree; reap; the
    // branch is done.
    for (const l of lanes) L.git(c.worktrees[l], ["switch", "--detach", head]);
    await afterMerge(a, c, lanes, head, runDir, lines, began, held.base);
    L.git(wt, ["branch", "-d", held.branch]);
    for (const f of ["json", "private"] as const) rmSync(endFile(a, f), { force: true });
    for (const l of lanes) L.writeRecord(a.repo, { state: "free", lane: l, game: a.game, worktree: c.worktrees[l], last: { stage: a.stage, game: a.game, merged: head, ended: now } });
    return { ...said, ...landed(pushed) };
  }
}

/**
 * Where a commit of the stage's holds what must not be public (a key a later one took out, or what a check held an
 * earlier end of it for), its work goes to the trunk as one commit: a push carries every commit it reaches, and the
 * repository is public. The lane's branch moves to that commit with no file changed; those it replaces stay on a branch of
 * this machine's, which nothing pushes. Returns the lane's head.
 */
function asOneCommit(a: StageArgs, c: L.LaneConfig, branch: string, base: string, head: string, lines: string[]): string {
  if (!existsSync(endFile(a, "private")) && secretCommits(a.repo, base, head).length === 0) return head;
  const reasons = L.git(a.repo, ["log", "--format=%B", `${base}..${head}`]).split("\n").filter((l) => /^(?:Shrinks|Kept|Amends):\s/.test(l) && secretsIn(l).length === 0);
  const trunks = L.git(a.repo, ["merge-base", "--independent", ...L.trunkRefs(a.repo, c)]).split("\n").filter(Boolean);
  const message = [`checkpoint(${a.game} ${a.stage}): its work as one commit`, ...(reasons.length > 0 ? ["", ...reasons] : [])].join("\n");
  const one = L.git(a.repo, ["commit-tree", "--no-gpg-sign", `${head}^{tree}`, ...trunks.flatMap((t) => ["-p", t]), "-m", message]).trim();
  const kept = `yard/${a.game}/private/${a.stage.replace(":", "-")}-${head.slice(0, 12)}`;
  if (L.sha(a.repo, `refs/heads/${kept}`) === null) L.git(a.repo, ["branch", kept, head]);
  L.git(a.repo, ["update-ref", `refs/heads/${branch}`, one, head]);
  lines.push(`a commit of ${a.stage}'s holds what a public repository must not, so its work lands as one commit without it; the stage's own commits stay on ${kept}, which is never pushed`);
  return one;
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

/** Step 5. `began`: when the end started; what it left in the lane is reaped (its test and the play copy run in groups
 * of their own, which end with them, so this finds only what escaped them). The copy's build records its process id
 * while it runs (reap.ts), so an end killed during it leaves a record the next end of the stage stops it by. A stage
 * a stop's page needs (the slice, the join, the shelf) leaves that stop's play copy (play-copy.ts), built in the lane
 * that holds the graphics lane's cones, or in its first lane with them added when its client imports what that lane
 * lacks. */
async function afterMerge(a: StageArgs, c: GameConfig, lanes: readonly Lane[], merged: string, runDir: string | null, lines: string[], began: number, base: string): Promise<void> {
  lines.push(...(await copyInLane(a, c, L.primaryOf(lanes), merged, runDir, base)));
  const roots = lanes.map((l) => c.worktrees[l]);
  const left = processesUnder(roots, standingOf(c), began).filter((p) => isStages(p, roots));
  if (left.length > 0) {
    await reapGroups(left.map((p) => p.pid));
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

/** `stage end` run again after the stage landed: the same answer, and a pending push tried once more. */
async function afterEnded(a: StageArgs, c: L.LaneConfig, ended: L.Ended, lines: string[]): Promise<EndOut> {
  const said = { stage: a.stage, game: a.game, lines };
  if (!L.isAncestor(a.repo, ended.merged, c.trunk)) return { ...said, state: "machine", faults: [{ code: "trunk.lost", path: c.trunk, message: `the trunk no longer holds ${ended.merged.slice(0, 12)}, where ${a.stage} ended` }] };
  // One ended before its end said what it found has only where it landed.
  const was = (ended.said as Landed | undefined) ?? { state: "landed", merged: ended.merged, pushed: ended.pushed, played: false, playable: null, met: [], advice: [], changed: [] };
  if (c.remote === null || ended.pushed) {
    lines.push(`${a.stage} ended at ${ended.merged.slice(0, 12)}; nothing is left to do`);
    return { ...said, ...was, pushed: c.remote === null ? null : true };
  }
  const f = await underTrunkLock(a.repo, () => pushWithRenewal(a.repo, c, c.push?.limit ?? L.PUSH_LIMIT));
  if (f === null) L.writeEnded(a.repo, { ...ended, pushed: true });
  lines.push(`${a.stage} ended at ${ended.merged.slice(0, 12)}; ${f === null ? `the pending push reached ${c.remote}` : `the push is still pending (${f.code}: ${f.message})`}`);
  return { ...said, ...was, pushed: f === null };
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
  for (const p of processesUnder(Object.values(roots), standingOf(c), held.since)) if (isStages(p, Object.values(roots))) faults.push({ code: "process.left", path: `pid ${p.pid}`, message: `${plain(p.command, roots)} ${p.where}; a stage closes every process it started (L83)` });
  if (faults.length > 0) return { ok: false, faults, lines: [`${a.stage} is not dropped`] };
  const trunk = L.sha(a.repo, c.trunk)!;
  const kept = `yard/${a.game}/dropped/${a.stage.replace(":", "-")}-${now.replace(/[^0-9]/g, "").slice(0, 14)}`;
  for (const l of lanes) L.git(c.worktrees[l], ["switch", "--detach", trunk]);
  if (L.sha(a.repo, `refs/heads/${held.branch}`) !== null) L.git(a.repo, ["branch", "-m", held.branch, kept]);
  rmSync(endFile(a, "private"), { force: true });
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
  const base = L.metTrunk(a.repo, c, held.branch);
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

/**
 * Of what a held end left to the session (`EndOut` outside), what still stands with the lane as it was. A path stands until
 * the stage's declared paths hold it, read as the end's guard reads them once the lane takes the trunk as it is now: the
 * game's lanes and check files at the trunk's head (a grant committed there, or the harness's own, as graph.ts
 * `clientDraws`) and, inside the game's folder, at the stage's head. A conflict stands while the trunk does not merge into
 * the lane, or a merge is open there. Anything else stands until the lane changes.
 */
export function unsettled(a: StageArgs, faults: readonly Fault[]): readonly Fault[] {
  const { c, lanes } = checked(a);
  const held = heldBy(a, lanes);
  const trunk = L.sha(a.repo, c.trunk);
  const head = L.sha(a.repo, `refs/heads/${held.branch}`);
  if (trunk === null || head === null) return faults;
  const declared = declaredPaths(a.repo, trunk, a.stage, a.game, lanes, readGameLanes(a.repo, head, a.game));
  const merges = (): boolean => !mergeOpen(c.worktrees[held.primary]) && L.trunkRefs(a.repo, c).every((t) => L.gitTry(a.repo, ["merge-tree", "--write-tree", head, t]).code === 0);
  return faults.filter((f) => (f.code === "path.outside" ? !matchesAny(f.path, declared) : f.code === "merge.conflict" ? !merges() : true));
}
