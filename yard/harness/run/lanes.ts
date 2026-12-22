// The lanes (DESIGN 2.3): one trunk, and for each game its own lanes (gameplay, graphics, words, harness), each a
// worktree, and a branch that lives for one stage. This file holds what a lane may write, the loop it runs, where each
// game's lanes are, which stage holds one, and the one way the runner calls git.
//
// A lane is keyed by its game and its kind. Two games never wait on each other for a lane; one game's lane runs one
// stage at a time; every stage of every game merges into the one trunk, under the one trunk lock. Before HM
// (2026-12-10) the machine had four lanes that every game shared, so a game's stage waited on another game's in every
// lane (`lane.held`): `adoptLanes` turns those four into each game's own, in place.
//
// Where things live. The lane config and the lane records are this machine's, not the game's: they hold absolute
// paths, which name the account, and the repository is public. So they live in the git common dir, which every
// worktree of the repository shares and git never commits:
//
//   <common>/yard/lanes.json                    the config: the trunk, the remote, the folder lanes are made in, the
//                                               loops, the push
//   <common>/yard/lanes/<game>/<lane>.json      the lane: its worktree, and which stage holds it or the last that
//                                               ended there; it exists once the game's first stage that needs it starts
//   <common>/yard/spare/<name>.json             a worktree no game holds, taken by the first game that needs a lane
//   <common>/yard/ended/<game>/<s>.json         a stage's end: the merged commit and whether the trunk was pushed
//   <common>/yard/trunk.lock                    the local lock the trunk moves under: stage ends and run records
//   <common>/yard/lanes.lock                    the local lock a lane is made, taken or adopted under
//
// A game's lanes are worktrees at `<folder>/<game>/<lane>`, beside its seats' scratch at `<folder>/<game>/scratch`.

import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, linkSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { type Lane, stageOf } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import type { BenchOptions } from "./bench.ts";

export const LANES: readonly Lane[] = ["gameplay", "graphics", "words", "harness"];

// ---- git, the one way in ----------------------------------------------------------------------------------------

/**
 * The owner's standing rules for git, held as code: never stash, reset --hard, clean or rebase; never a forced push;
 * never a change that throws work away. Every git call of the runner passes through `refuseNever`.
 */
const NEVER: readonly { readonly what: string; readonly hit: (a: readonly string[]) => boolean }[] = [
  { what: "git stash", hit: (a) => a[0] === "stash" },
  { what: "git reset --hard", hit: (a) => a[0] === "reset" && a.some((x) => x === "--hard" || x === "--merge" || x === "--keep") },
  { what: "git clean", hit: (a) => a[0] === "clean" },
  { what: "git rebase", hit: (a) => a[0] === "rebase" || (a[0] === "pull" && a.some((x) => x === "-r" || x.startsWith("--rebase"))) },
  {
    what: "a forced or deleting push",
    hit: (a) => a[0] === "push" && a.some((x) => ["-f", "--force", "--mirror", "--delete", "-d", "--prune", "--all", "--tags"].includes(x) || x.startsWith("--force") || x.startsWith("+") || x.startsWith(":")),
  },
  { what: "a forced branch change", hit: (a) => a[0] === "branch" && a.some((x) => ["-D", "-f", "--force", "-M", "-C"].includes(x)) },
  { what: "a checkout that throws changes away", hit: (a) => (a[0] === "checkout" || a[0] === "switch" || a[0] === "worktree") && a.some((x) => ["-f", "--force", "--discard-changes", "-B", "-C", "--overwrite-ignore"].includes(x)) },
  { what: "a checkout of paths over the work tree", hit: (a) => (a[0] === "checkout" || a[0] === "restore") && a.includes("--") },
];

/** Throws when `args` is one of the things the owner never wants run. `args[0]` is the subcommand. */
export function refuseNever(args: readonly string[]): void {
  if (args.length === 0 || args[0]!.startsWith("-")) throw new Error(`git ${args.join(" ")}: the subcommand comes first`);
  const hit = NEVER.find((n) => n.hit(args));
  if (hit !== undefined) throw new Error(`refused: ${hit.what} is never run (git ${args.join(" ")})`);
}

export type GitRun = { readonly code: number; readonly out: string; readonly err: string };

export const GIT_ENV = (): NodeJS.ProcessEnv => ({ ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "", SSH_ASKPASS: "", GIT_EDITOR: "true", GIT_MERGE_AUTOEDIT: "no" });

/** Git's own words when another git process holds the index of this work tree. */
export const indexBusy = (err: string): boolean => /index\.lock': File exists|Unable to create '[^']*index\.lock'/.test(err);
/** How long a command waits for another git process to let go of the index, in all (ms), and between tries. Two games'
 *  advances share the trunk's checkout: each one's commits name its own paths, so all they can collide on is the index. */
export const INDEX_WAIT = { total: 90_000, step: 250 };
const pause = (ms: number): void => void Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** A git command in `cwd`. Never throws for a git failure; read `code`. A command refused because another git process
 *  holds the index is tried again until `INDEX_WAIT.total` has passed; git changes nothing when it is refused so.
 *  `env`: variables set for this command beside `GIT_ENV`'s. */
export function gitTry(cwd: string, args: readonly string[], env: Readonly<Record<string, string>> = {}): GitRun {
  refuseNever(args);
  const until = Date.now() + INDEX_WAIT.total;
  for (;;) {
    const r = spawnSync("git", args, { cwd, encoding: "utf8", env: { ...GIT_ENV(), ...env }, maxBuffer: 1 << 28 });
    const run = { code: r.status ?? 1, out: r.stdout ?? "", err: `${r.stderr ?? ""}${r.error ? String(r.error) : ""}` };
    if (run.code === 0 || !indexBusy(run.err) || Date.now() >= until) return run;
    pause(INDEX_WAIT.step);
  }
}

/** A git command in `cwd`; its output, or an error that names the command. */
export function git(cwd: string, args: readonly string[], env: Readonly<Record<string, string>> = {}): string {
  const r = gitTry(cwd, args, env);
  if (r.code !== 0) throw new Error(`git ${args.join(" ")}: ${(r.err || r.out).trim()}`);
  return r.out;
}

/** A file's bytes at a commit, or null when the commit does not hold it. Bytes, not text: a picture is written back whole. */
export function blobAt(cwd: string, rev: string, path: string): Buffer | null {
  const args = ["cat-file", "blob", `${rev}:${path}`];
  refuseNever(args);
  const r = spawnSync("git", args, { cwd, env: GIT_ENV(), maxBuffer: 1 << 30 });
  return r.status === 0 ? r.stdout : null;
}

export const sha = (cwd: string, rev: string): string | null => {
  const r = gitTry(cwd, ["rev-parse", "--verify", "--quiet", `${rev}^{commit}`]);
  return r.code === 0 ? r.out.trim() : null;
};

export const isAncestor = (cwd: string, a: string, b: string): boolean => gitTry(cwd, ["merge-base", "--is-ancestor", a, b]).code === 0;

/**
 * The trunk as this machine knows it: the local trunk, and the remote's as it was last fetched, when there is a remote.
 * A stage's end merges both into its lane (stage.ts `mergeTrunkInto`): the remote's holds what another machine pushed,
 * which the local trunk lacks until a stage end here takes it.
 */
export function trunkRefs(repo: string, c: Pick<LaneConfig, "trunk" | "remote">): readonly string[] {
  const remote = c.remote === null ? null : `refs/remotes/${c.remote}/${c.trunk}`;
  return [c.trunk, ...(remote !== null && sha(repo, remote) !== null ? [remote] : [])];
}

/** The author, committer and time of the base `metTrunk` writes, fixed: the same trunks and head give the same commit. */
const MET_ENV = { GIT_AUTHOR_NAME: "yard", GIT_AUTHOR_EMAIL: "yard@localhost", GIT_AUTHOR_DATE: "2026-12-20T00:00:00Z", GIT_COMMITTER_NAME: "yard", GIT_COMMITTER_EMAIL: "yard@localhost", GIT_COMMITTER_DATE: "2026-12-20T00:00:00Z" };

/**
 * Where `head` last met the trunk: the commit every reading of what a stage changed starts from (guard.ts `base`: its
 * paths, check files, shrinks, kept parts and amendments; the changed files its end's loop is given; a carried patch).
 * It is git's merge base of the head and both of `trunkRefs` taken together, so nothing the head holds of either trunk
 * is read as the stage's, and a commit on neither is. Read from the local trunk alone, a lane that had taken the
 * remote's trunk read another machine's commits as its own (last-train's G1, 2026-12-20: 93 files of other games and 2
 * check files refused its end twice).
 *
 * When the head holds commits of each trunk that the other lacks (this machine's run records, which the next stage end
 * pushes, beside another machine's work), git finds one such point on each, and the base is their merge: a commit no
 * branch names, with them as its parents, so `<base>..<head>` lists only the stage's commits and the base's files are
 * the trunks' merged. Where that merge conflicts, its files hold the conflict, and the lane's resolution of it reads as
 * the stage's own.
 */
export function metTrunk(repo: string, c: Pick<LaneConfig, "trunk" | "remote">, head: string): string {
  const met = git(repo, ["merge-base", "--all", head, ...trunkRefs(repo, c)]).split("\n").filter(Boolean);
  let base = met[0]!;
  for (const other of met.slice(1)) {
    // Exit 1 is a merge with conflicts: its tree is still written, the first line of the output.
    const m = gitTry(repo, ["merge-tree", "--write-tree", base, other]);
    if (m.code !== 0 && m.code !== 1) throw new Error(`git merge-tree --write-tree ${base} ${other}: ${(m.err || m.out).trim()}`);
    base = git(repo, ["commit-tree", "--no-gpg-sign", m.out.split("\n")[0]!.trim(), "-p", base, "-p", other, "-m", "where the stage met the trunk"], MET_ENV).trim();
  }
  return base;
}

/** Files a worktree holds that are not committed: changed, staged, untracked (ignored files are not counted). */
export function dirtyFiles(worktree: string): readonly string[] {
  return git(worktree, ["status", "--porcelain=v1", "--untracked-files=all"])
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => l.slice(3));
}

/** The repository's top folder, from any folder inside it. */
export const topOf = (dir: string): string => realpathSync(git(dir, ["rev-parse", "--show-toplevel"]).trim());

/** The folder every worktree of the repository shares (`.git` of the main checkout). Asked once a repository: every
 * lane record is read through it. */
const COMMON = new Map<string, string>();
export const commonDir = (repo: string): string => {
  let dir = COMMON.get(repo);
  if (dir === undefined) COMMON.set(repo, (dir = realpathSync(git(repo, ["rev-parse", "--path-format=absolute", "--git-common-dir"]).trim())));
  return dir;
};

/** Each worktree of the repository and the branch it has checked out (null when detached). */
export function worktrees(repo: string): readonly { readonly path: string; readonly branch: string | null; readonly head: string | null }[] {
  const out: { path: string; branch: string | null; head: string | null }[] = [];
  for (const block of git(repo, ["worktree", "list", "--porcelain"]).split("\n\n")) {
    const lines = block.split("\n");
    const path = lines.find((l) => l.startsWith("worktree "))?.slice(9);
    if (path === undefined) continue;
    const branch = lines.find((l) => l.startsWith("branch "))?.slice(7).replace(/^refs\/heads\//, "") ?? null;
    const head = lines.find((l) => l.startsWith("HEAD "))?.slice(5) ?? null;
    out.push({ path: existsSync(path) ? realpathSync(path) : path, branch, head });
  }
  return out;
}

// ---- what a lane may write ----------------------------------------------------------------------------------------

/** A game's folder (DESIGN 8.1), from the repository root. */
export const gameDir = (game: string): string => `yard/games/${game}`;

/** Paths a game adds to its lanes, from `games/<id>/game.json`'s `lanes` (the first game lives in packages/content-noir). */
export type GameLanes = Partial<Record<Lane, readonly string[]>>;

/**
 * What each lane may write (DESIGN 2.3's table), as globs from the repository root. `**` is any depth.
 * The harness lane also holds every file on the check-files list (3.7): only a `harness:` stage writes those.
 * A game's `players/` and `variants/` (8.1) are the gameplay lane's: A2 writes the pilot's weights, F4 the variants.
 * A game's `client/` is the graphics lane's: the slice stage copies the client template there, and the screens
 * stages draw the game through it. So is its `readers/`, the reader stage's answers (harness/readers/cache.ts): a
 * screens stage runs the reader stage in the graphics lane, and its gate reads the answers there. The shell (`yard/packages/shell`) draws every game, so it is the harness's: a game's
 * stage that finds it short writes an ask to the harness naming the shell's file.
 */
export function lanePaths(lane: Lane, game: string, extra: GameLanes = {}, checkFiles: readonly string[] = []): readonly string[] {
  const g = gameDir(game);
  const own: Record<Lane, readonly string[]> = {
    gameplay: [
      ...["core", "mechanics", "protocol", "sim", "discover", "players", "lint", "lock"].map((p) => `yard/packages/${p}/**`),
      ...["content", "mechanics", "examples", "bible", "players", "variants"].map((p) => `${g}/${p}/**`),
    ],
    graphics: ["yard/packages/client/**", ...["client", "skin", "art", "style", "audio", "readers"].map((p) => `${g}/${p}/**`), `art-runs/yard-${game}/**`],
    words: ["yard/packages/wiki/**", `${g}/wiki/**`],
    // The loops, the temp folders' helper, the workspace's script lines and its lock: every lane runs them, so only a
    // harness: stage changes them. The workspace's member list and the root configs stay outside every lane: a game's
    // packages are set up once, by the scaffold, in the session's own commit at T0.
    harness: ["yard/harness/**", "yard/loops/**", "yard/packages/shell/**", "yard/packages/tmp/**", "yard/package.json", "yard/pnpm-lock.yaml", ...checkFiles],
  };
  return [...own[lane], ...(extra[lane] ?? [])];
}

/**
 * Every game's run folder, from the repository root (DESIGN 2.1): written in the trunk's checkout and committed there
 * by `advance` (run-folder.ts). No lane's paths hold it, so no stage commits it and no loop reads it.
 */
export const RUNS_DIR = "yard/runs/";

/** A game's documents (DESIGN 8.2): its research, its story's drafts and outline, from the repository root. */
export const gameDocsDir = (game: string): string => `docs/yard/${game}`;

/**
 * The stages that write the game's documents besides their lanes' paths: the theme phase's (T1 research, T2 the
 * story, T6 style, T3 the mechanic's drafts, ...). The phase runs in order (graph.ts) but for the slice beside the
 * probes, which writes only its own folder there (graph.ts `docs`), so no two stages write one document at once; no
 * later stage writes there.
 */
export const writesGameDocs = (stage: string): boolean => !isHarnessStage(stage) && stageOf(stage).phase === "theme" && stageOf(stage).docs === undefined;

/** The folder of the game's documents a theme stage that runs beside another writes whole (graph.ts `docs`), or null. */
export const ownDocsFolder = (stage: string, game: string): string | null => {
  const own = isHarnessStage(stage) ? undefined : stageOf(stage).docs;
  return own === undefined ? null : `${gameDocsDir(game)}/${own}`;
};

/**
 * A later stage of a game (with a lane, after the theme phase) amends the game's documents only for a finding that made
 * a sentence false, named in its checkpoint (guard.ts `amendFaults`; ask A1-doc-forge-prop, 2026-12-12: the second
 * game's mechanic document said its forge works one piece a visit and its meadow holds no prop, while the rules stage
 * had measured and built otherwise, and no lane after the theme phase could write the document).
 */
export const amendsGameDocs = (stage: string): boolean => !isHarnessStage(stage) && stageOf(stage).lanes.length > 0 && (stageOf(stage).phase !== "theme" || stageOf(stage).docs !== undefined);

/** A `harness:` stage (2.3): the one kind of stage that may write check files. Its id is `harness:<name>`. */
export const isHarnessStage = (stage: string): boolean => /^harness:[a-z0-9][a-z0-9-]*$/.test(stage);

/** The lanes a stage holds: graph.ts's, or the harness lane for a `harness:` stage. Throws for an unknown stage. */
export function lanesOf(stage: string): readonly Lane[] {
  return isHarnessStage(stage) ? ["harness"] : stageOf(stage).lanes;
}

/**
 * The lane whose worktree a stage works in. A stage that holds the graphics lane works there: `yard new` makes the
 * lanes sparse, and only the graphics lane's checkout holds the game's art run (the disk plan counts it in one lane),
 * while a stage's checkpoints and end take every path it may write, the art run's among them. Any other stage works in
 * its first lane.
 */
export const primaryOf = (lanes: readonly Lane[]): Lane => (lanes.includes("graphics") ? "graphics" : lanes[0]!);

/** The stage's branch. It lives from `stage start` to `stage end`. */
export const branchOf = (game: string, stage: string): string => `yard/${game}/${stage.replace(":", "-")}`;

// ---- the loop a lane runs -----------------------------------------------------------------------------------------

/** A loop: the command run from the worktree's `yard/` at the merged head, and its budget in seconds (2.5, L86). */
export type LoopSpec = { readonly cmd: readonly string[]; readonly budget: number; readonly what: string };

/** Each lane's one loop. The words lane's wiki checks (packages/wiki/test/build.test.ts) and the harness's own tests run in `pnpm game`. */
export function defaultLoop(lane: Lane): LoopSpec {
  const game: LoopSpec = { cmd: ["pnpm", "game"], budget: LIMITS["loop.game"].value, what: "pnpm game" };
  if (lane === "graphics") return { cmd: ["pnpm", "gfx"], budget: LIMITS["loop.gfx"].value * 60, what: "pnpm gfx" };
  return game;
}

// ---- the machine's config ------------------------------------------------------------------------------------------

export type LaneConfig = {
  /** The trunk branch (2.3: `main`). */
  readonly trunk: string;
  /** Where the trunk is pushed, or null for none. */
  readonly remote: string | null;
  /** The folder each game's lanes are made in, absolute: `<folder>/<game>/<lane>`, and its seats' scratch beside them. */
  readonly folder: string;
  readonly loops?: Partial<Record<Lane, LoopSpec>>;
  /** How `stage end` reads the bench before each loop (bench.ts): the workload's threads, by default the worker lock's
   * slots. A test gives a small workload, a file for its best speed, and the load split and the memory it means. */
  readonly bench?: Pick<BenchOptions, "threads" | "units" | "file" | "load" | "memory">;
  /** A push's time limit in seconds, and how many rejected pushes are fetched, merged and retried. */
  readonly push?: { readonly limit?: number; readonly tries?: number };
  /** Renews the art store's write token. Run before a push that carries pictures: an expired one loops (2.3). */
  readonly renew?: readonly string[] | null;
  /** Builds a stop's play copy in a lane (2.4, play-copy.ts), run from its `yard/` with `--game <id> --out <folder>`
   * after it. Absent: the lane's own `node harness/bin/yard.ts play --copy`. A test gives a stub build. */
  readonly play?: readonly string[] | null;
  /** Installs a lane's packages, run in its `yard/` after a merge moved a package file (stage.ts packagesMoved). Null:
   * never. Absent: `pnpm install --frozen-lockfile`. */
  readonly install?: readonly string[] | null;
  /** Command patterns of standing processes that belong to no stage (the repository's backup daemon). */
  readonly standing?: readonly string[];
  /** The most of a loop's wait for the machine's worker lock its budget forgives, in seconds (stage.ts; an hour when
   * absent). A test sets it short. */
  readonly lockWaitCap?: number;
  /** The game's client suite's budget at a stage's end, in seconds, before the bench's scale (`loop.game`'s when
   * absent; stage.ts runLoops). A test sets it short. */
  readonly clientBudget?: number;
};

/** A push hangs past this (seconds)†. An expired art-store token loops and never ends on its own. */
export const PUSH_LIMIT = 300;
/** Rejected pushes fetched, merged and retried before the push is reported†. */
export const PUSH_TRIES = 3;

export const yardDir = (repo: string): string => join(commonDir(repo), "yard");
export const configPath = (repo: string): string => join(yardDir(repo), "lanes.json");

export function writeJson(file: string, value: unknown): void {
  mkdirSync(resolve(file, ".."), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(tmp, file);
}

export function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

/** lanes.json as written before each game had lanes of its own (HM, 2026-12-10): four worktrees every game shared. */
type SharedConfig = Omit<LaneConfig, "folder"> & { readonly folder?: string; readonly worktrees: Readonly<Record<Lane, string>> };

const rawConfig = (repo: string): LaneConfig | SharedConfig | null => readJson<LaneConfig | SharedConfig>(configPath(repo));

/** The shared four of a config written before HM, or null. */
const sharedOf = (c: LaneConfig | SharedConfig | null): Readonly<Record<Lane, string>> | null => (c !== null && "worktrees" in c && c.worktrees !== undefined ? c.worktrees : null);

/** The folder the shared four were made in: their parent (the first's, if they differ). */
const sharedFolder = (w: Readonly<Record<Lane, string>>): string => dirname(w.gameplay);

/** The config. One written before HM, with the shared four, reads with their folder as the folder new lanes are made in. */
export function readConfig(repo: string): LaneConfig {
  const c = rawConfig(repo);
  if (c === null) throw new Error(`no lanes on this machine (${configPath(repo)}); \`pnpm yard stage lanes --make <folder>\` names the folder each game's lanes are made in`);
  const shared = sharedOf(c);
  if (shared !== null) {
    for (const l of LANES) if (typeof shared[l] !== "string") throw new Error(`lanes.json names no worktree for the shared ${l} lane`);
    const { worktrees: _, ...rest } = c as SharedConfig;
    return { ...rest, folder: c.folder ?? sharedFolder(shared) };
  }
  if (typeof c.folder !== "string") throw new Error(`lanes.json names no folder for the lanes; \`pnpm yard stage lanes --make <folder>\` names it`);
  return c as LaneConfig;
}

/** Whether this machine's lane files are as written before HM: the shared four in lanes.json, or their records. */
export const isShared = (repo: string): boolean => sharedOf(rawConfig(repo)) !== null || LANES.some((l) => existsSync(sharedRecordPath(repo, l)));

export const loopOf = (c: LaneConfig, lane: Lane): LoopSpec => c.loops?.[lane] ?? defaultLoop(lane);

/** A loop's budget under the bench's scale (2.5, L86): at least the budget, at most loop.bench-scale times it. */
export const scaledBudget = (budget: number, scale: number): number => budget * Math.min(Math.max(scale, 1), LIMITS["loop.bench-scale"].value);

// ---- a lane's installed packages (T1-lane-deps, 2026-12-10) ---------------------------------------------------------

/** The command that installs a lane's packages, run in its `yard/`: the config's, or pnpm's from the lock; null never. */
export const installCommand = (c: Pick<LaneConfig, "install"> | null): readonly string[] | null => (c?.install === undefined ? ["pnpm", "install", "--frozen-lockfile"] : c.install);

/**
 * Whether a lane's installed packages are not its lockfile's: pnpm keeps the lockfile it installed from at
 * `node_modules/.pnpm/lock.yaml`, and a lane whose copy differs from its `pnpm-lock.yaml` (or has none) lacks what its
 * tree imports. The third game's words lane was installed before the shell package existed, then moved to the trunk at
 * a stage's start with nothing installed: 11 of its loop's 35 steps failed on an unchanged tree. A workspace package
 * the lockfile gives dependencies whose own node_modules is gone is stale too, though the copy is the lockfile's (the
 * HL check, 2026-12-10: `--install` said "kept" while the shell's types did not resolve). A tree with no lockfile has
 * nothing to install.
 */
export function packagesStale(worktree: string): boolean {
  const yard = join(worktree, "yard");
  const lock = join(yard, "pnpm-lock.yaml");
  if (!existsSync(lock)) return false;
  const have = join(yard, "node_modules", ".pnpm", "lock.yaml");
  const text = readFileSync(lock, "utf8");
  if (!existsSync(have) || readFileSync(have, "utf8") !== text) return true;
  return importersWithDependencies(text).some((p) => !existsSync(join(yard, p, "node_modules")));
}

/** The workspace packages a pnpm lockfile installs dependencies for: each key under `importers:` whose value is not `{}`. */
export function importersWithDependencies(lock: string): readonly string[] {
  const out: string[] = [];
  let inside = false;
  for (const line of lock.split("\n")) {
    if (/^importers:\s*$/.test(line)) inside = true;
    else if (inside && /^\S/.test(line)) break;
    else if (inside) {
      const m = /^ {2}([^\s'"][^:]*|'[^']*'|"[^"]*"):\s*(\{\})?\s*$/.exec(line);
      if (m !== null && m[2] === undefined) out.push(m[1]!.replace(/^['"]|['"]$/g, ""));
    }
  }
  return out;
}

/**
 * Installs a lane's packages when they are not its lockfile's (`packagesStale`), and says what it did: a line, or a
 * fault when the install fails or runs past 15 minutes. Nothing when the config says never (install null).
 */
export function installIfStale(c: Pick<LaneConfig, "install"> | null, worktree: string, lane: string): { readonly line: string | null; readonly fault: { readonly code: string; readonly path: string; readonly message: string } | null } {
  const cmd = installCommand(c);
  if (cmd === null || !packagesStale(worktree)) return { line: null, fault: null };
  const began = Date.now();
  const r = spawnSync(cmd[0]!, cmd.slice(1), { cwd: join(worktree, "yard"), encoding: "utf8", timeout: 15 * 60_000, maxBuffer: 1 << 26 });
  if (r.status !== 0) {
    const said = `${r.stderr ?? ""}${r.stdout ?? ""}${r.error ? String(r.error) : ""}`.trim().split("\n").slice(-3).join(" ").slice(0, 300);
    return { line: null, fault: { code: "lane.install", path: cmd.join(" "), message: `the ${lane} lane's packages are not its lockfile's, and ${cmd.join(" ")} ${r.error && /ETIMEDOUT/.test(String(r.error)) ? "ran past 15 min" : `failed (exit ${r.status ?? "none"})`}: ${said}` } };
  }
  return { line: `the ${lane} lane's packages were not its lockfile's: ${cmd.join(" ")} ran in ${Math.round((Date.now() - began) / 100) / 10} s`, fault: null };
}

/**
 * Writes the config: the trunk, the remote, and the folder each game's lanes are made in. It makes no worktree: a
 * game's lane is made when its first stage that needs it starts (game-lanes.ts `ensureLane`). Run again, it keeps
 * what it is not given; on a machine with the shared four it adopts them first (`adoptLanes`).
 */
export function makeLanes(repo: string, folder: string, opts: { readonly trunk?: string; readonly remote?: string | null } = {}): LaneConfig {
  if (isShared(repo)) adoptLanes(repo);
  const prior = rawConfig(repo) as LaneConfig | null;
  const trunk = opts.trunk ?? prior?.trunk ?? "main";
  if (sha(repo, trunk) === null) throw new Error(`no trunk branch '${trunk}'`);
  const remotes = git(repo, ["remote"]).split("\n").filter(Boolean);
  const remote = opts.remote !== undefined ? opts.remote : prior?.remote !== undefined ? prior.remote : remotes.includes("origin") ? "origin" : null;
  if (remote !== null && !remotes.includes(remote)) throw new Error(`no remote '${remote}'`);
  mkdirSync(folder, { recursive: true });
  const config: LaneConfig = { ...(prior ?? {}), trunk, remote, folder: realpathSync(folder) };
  writeJson(configPath(repo), config);
  return config;
}

/** Names the command that renews the art store's write token before a push that carries pictures (`renew`). */
export function setRenew(repo: string, cmd: readonly string[]): LaneConfig {
  const c = rawConfig(repo);
  if (c === null) throw new Error(`no lanes on this machine (${configPath(repo)}); \`pnpm yard stage lanes --make <folder>\` makes them first`);
  if (cmd.length === 0) throw new Error("--renew names a command: its words, as one argument");
  writeJson(configPath(repo), { ...c, renew: [...cmd] });
  return readConfig(repo);
}

// ---- a game's lanes, and which stage holds one -----------------------------------------------------------------

/** Where a lane's worktree is, absolute. A lane is its game's; it was made at `<folder>/<game>/<lane>`, or was one of
 * the shared four, adopted where it stands. */
type Where = { readonly lane: Lane; readonly game: string; readonly worktree: string };

export type Held = Where & {
  readonly state: "held";
  readonly stage: string;
  /** The lane whose worktree the stage works in. A stage of several lanes holds the others clean. */
  readonly primary: Lane;
  readonly branch: string;
  /** The trunk commit the branch was made from. */
  readonly base: string;
  readonly started: string;
  /** When it started by this machine's clock (milliseconds), which a run's own clock may not be: a process older than
   * this is not one the stage left (L83). */
  readonly since?: number;
  /**
   * The round launched last in the lane, and when by this machine's clock (milliseconds), which the run's own clock
   * (`--now`) may not be: a process in the lane older than its round is no process this round left (HV-NH7a), and its
   * end holds it as foreign, with no round, rather than give the round a fix round for an earlier round's leftover.
   */
  readonly round?: { readonly n: number; readonly since: number };
  /** The last head the lane's loop passed at, so `stage end` run again does not run it twice on one head. */
  readonly looped?: string;
};
export type Free = Where & { readonly state: "free"; readonly last: { readonly stage: string; readonly game: string; readonly merged: string; readonly ended: string } | null };
export type LaneRecord = Held | Free;

export const recordPath = (repo: string, game: string, lane: Lane): string => join(yardDir(repo), "lanes", game, `${lane}.json`);

/** A shared lane's record, as written before HM: no game in its path, no worktree in it. */
type SharedRecord = Omit<Held, "worktree"> | (Omit<Free, "worktree" | "game"> & { readonly game?: string });
const sharedRecordPath = (repo: string, lane: Lane): string => join(yardDir(repo), "lanes", `${lane}.json`);
const readShared = (repo: string, lane: Lane): SharedRecord | null => readJson<SharedRecord>(sharedRecordPath(repo, lane));

/**
 * The game's lane of this kind, or null when the game has none yet. On a machine not yet adopted (`adoptLanes`), a
 * shared lane one of the game's stages holds reads as the game's: the stage that holds it carries on.
 */
export function readRecord(repo: string, game: string, lane: Lane): LaneRecord | null {
  const own = readJson<LaneRecord>(recordPath(repo, game, lane));
  if (own !== null) return endedSince(repo, own) ?? own;
  const shared = sharedOf(rawConfig(repo));
  const old = shared === null ? null : readShared(repo, lane);
  return old !== null && old.state === "held" && old.game === game ? { ...old, worktree: shared![lane] } : null;
}

/**
 * A held lane's record as the end of its stage left it, when that end ran the code before HM: a stage end in flight
 * when the shared four were adopted writes its lane free at `lanes/<lane>.json`, where that code keeps it, and the
 * game's own record still says held (the HM check, 2026-12-10: the second game's next stage was refused, its lane held by
 * the stage that had ended). Null when no such record ends this hold. Adoption folds it in (`adoptPlan`).
 */
function endedSince(repo: string, own: LaneRecord): Free | null {
  if (own.state !== "held" || sharedOf(rawConfig(repo)) !== null) return null;
  const old = readShared(repo, own.lane);
  if (old === null || old.state !== "free" || old.last === null) return null;
  const { last } = old;
  return last.game === own.game && last.stage === own.stage && last.ended >= own.started ? { state: "free", lane: own.lane, game: own.game, worktree: own.worktree, last } : null;
}

/** Writes a lane's record. On a machine not yet adopted, the shared four are adopted first, so no record is written
 * into a layout that no longer holds. */
export function writeRecord(repo: string, r: LaneRecord): void {
  if (isShared(repo)) adoptLanes(repo);
  writeJson(recordPath(repo, r.game, r.lane), r);
}

/** A lane's worktree, or null when the game has no lane of that kind yet. */
export const laneWorktree = (repo: string, game: string, lane: Lane): string | null => readRecord(repo, game, lane)?.worktree ?? null;

/** Every game's lanes on this machine, by game, then in the order of LANES. */
export function everyLane(repo: string): readonly LaneRecord[] {
  const dir = join(yardDir(repo), "lanes");
  const games = new Set<string>();
  if (existsSync(dir)) for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) games.add(e.name);
  const shared = sharedOf(rawConfig(repo));
  if (shared !== null)
    for (const l of LANES) {
      const old = readShared(repo, l);
      if (old?.state === "held") games.add(old.game);
    }
  return [...games].sort().flatMap((g) => LANES.flatMap((l) => readRecord(repo, g, l) ?? []));
}

/** A worktree no game holds: one of the shared four that was free when they were adopted. The first game whose stage
 * needs a lane it lacks takes one (game-lanes.ts `ensureLane`), rather than making a lane beside it. */
export type Spare = { readonly name: string; readonly lane: Lane; readonly worktree: string };

export const sparePath = (repo: string, name: string): string => join(yardDir(repo), "spare", `${name}.json`);

/** The spares, the files' own and, on a machine not yet adopted, each shared lane no stage holds. */
export function spares(repo: string): readonly Spare[] {
  const dir = join(yardDir(repo), "spare");
  const out: Spare[] = existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith(".json"))
        .sort()
        .flatMap((f) => readJson<Spare>(join(dir, f)) ?? [])
    : [];
  const shared = sharedOf(rawConfig(repo));
  if (shared === null) return out;
  const taken = new Set([...everyLane(repo).map((r) => r.worktree), ...out.map((s) => s.worktree)]);
  for (const l of LANES) if (readShared(repo, l)?.state !== "held" && !taken.has(shared[l])) out.push({ name: l, lane: l, worktree: shared[l] });
  return out;
}

/** Every worktree a lane or a spare holds: the harness's own folders, which the bench and the run's record name. */
export const everyWorktree = (repo: string): readonly string[] => [...everyLane(repo).map((r) => r.worktree), ...spares(repo).map((s) => s.worktree)];

/** The lane a folder is in, or null: a folder inside a lane's worktree. */
export function laneAt(repo: string, folder: string): LaneRecord | null {
  const at = existsSync(folder) ? realpathSync(folder) : folder;
  const inside = (w: string) => {
    const root = existsSync(w) ? realpathSync(w) : w;
    return at === root || at.startsWith(`${root}/`);
  };
  return everyLane(repo).find((r) => inside(r.worktree)) ?? null;
}

// ---- the lanes lock, and the shared four adopted -------------------------------------------------------------------

/** Whether a process runs (a process of another user counts). */
export const alive = (pid: number): boolean => {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
};


// ---- a local lock as a file ---------------------------------------------------------------------------------------
//
// The trunk lock and the lanes lock are files that hold their holder's process id and a token of its own. A holder
// creates the file whole: it writes a file of its own, then links it into place, which fails when the lock exists. A
// lock read empty or half written is never a dead holder (HM, 2026-12-10: two stage ends reached the trunk at once; the
// second read the first's lock between its creation and its id, took the empty file for a dead holder, removed it and
// went in too, and the first's fast-forward failed under it; and a holder's release removed whatever lock was there,
// another's too). A lock whose process is gone is broken under a breaker lock, and only while it is still that lock.

/** The lock's text for one hold: the process id, and a token no other hold has. */
export const lockText = (): string => `${process.pid} ${randomUUID()}\n`;

const readOrNull = (file: string): string | null => {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
};

/** Creates `file` holding `text`, whole, or returns false when it exists. */
export function createWhole(file: string, text: string): boolean {
  const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`;
  writeFileSync(tmp, text);
  try {
    linkSync(tmp, file);
    return true;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw e;
  } finally {
    rmSync(tmp, { force: true });
  }
}

/**
 * One try at the lock: true when it is now this hold's; else the process that holds it. A lock whose holder is gone is
 * removed under a breaker lock, and only when it still holds what was read, so two waiters never break a live one.
 */
export function tryLock(file: string, text: string): true | number {
  if (createWhole(file, text)) return true;
  const seen = readOrNull(file);
  if (seen === null) return 0;
  const pid = Number(seen.split(" ")[0]);
  if (alive(pid)) return pid;
  const breaker = `${file}.break`;
  if (createWhole(breaker, text)) {
    try {
      if (readOrNull(file) === seen) rmSync(file, { force: true });
    } finally {
      rmSync(breaker, { force: true });
    }
  } else {
    // A breaker a killed process left: a breaking takes milliseconds.
    try {
      if (Date.now() - statSync(breaker).mtimeMs > 60_000) rmSync(breaker, { force: true });
    } catch {
      // gone
    }
  }
  return 0;
}

/** Ends a hold: the lock is removed only while it is still this hold's. */
export function unlock(file: string, text: string): void {
  if (readOrNull(file) === text) rmSync(file, { force: true });
}

/**
 * Runs `fn` holding the local lock a lane is made, taken from the spares or adopted under, so two games' advances never
 * take one spare or write one config at once. A lock whose process is gone is taken over. Not reentrant: `fn` never
 * takes it again.
 */
export function underLanesLock<T>(repo: string, fn: () => T, waitMs = 10 * 60_000): T {
  const file = join(yardDir(repo), "lanes.lock");
  mkdirSync(dirname(file), { recursive: true });
  const text = lockText();
  const until = Date.now() + waitMs;
  for (let held = tryLock(file, text); held !== true; held = tryLock(file, text)) {
    if (Date.now() > until) throw new Error(`the lanes lock is held by process ${held}`);
    if (held !== 0) pause(100);
  }
  try {
    return fn();
  } finally {
    unlock(file, text);
  }
}

const home = (p: string): string => p.split(homedir()).join("~");

/** What adopting the shared four does, as lines, and the writes that do it. Reads nothing it then writes twice. */
function adoptPlan(repo: string): { readonly lines: readonly string[]; readonly writes: readonly (() => void)[] } {
  const raw = rawConfig(repo);
  if (raw === null) throw new Error(`no lanes on this machine (${configPath(repo)})`);
  const shared = sharedOf(raw);
  const lines: string[] = [];
  const writes: (() => void)[] = [];
  if (shared !== null) {
    const folder = raw.folder ?? sharedFolder(shared);
    const own = (wt: string) => [...everyLaneOwn(repo)].find((r) => r.worktree === wt) ?? null;
    for (const l of LANES) {
      const wt = shared[l];
      const old = readShared(repo, l);
      const had = own(wt);
      if (had !== null) {
        lines.push(`the shared ${l} lane is ${had.game}'s ${had.lane} lane already (${home(wt)})`);
        continue;
      }
      if (old !== null && old.state === "held") {
        lines.push(`the shared ${l} lane, held by ${old.game} ${old.stage} on ${old.branch}, becomes ${old.game}'s ${l} lane where it stands, still held (${home(wt)})`);
        writes.push(() => writeJson(recordPath(repo, old.game, l), { ...old, worktree: wt }));
        continue;
      }
      if (existsSync(sparePath(repo, l))) {
        lines.push(`the shared ${l} lane is a spare already (${home(wt)})`);
        continue;
      }
      const last = old !== null && old.state === "free" && old.last !== null ? `, last ${old.last.game} ${old.last.stage}` : "";
      lines.push(`the shared ${l} lane is free${last}: it stays where it stands as a spare, for the first game whose stage needs a lane it lacks (${home(wt)})`);
      writes.push(() => writeJson(sparePath(repo, l), { name: l, lane: l, worktree: wt } satisfies Spare));
    }
    lines.push(`lanes.json names no shared lane from now on; a game's lanes are made in ${home(join(folder, "<game>"))}/ when its first stage that needs one starts`);
    writes.push(() => {
      const { worktrees: _, ...rest } = raw as SharedConfig;
      writeJson(configPath(repo), { ...rest, folder });
    });
  }
  const left = LANES.filter((l) => existsSync(sharedRecordPath(repo, l)));
  if (shared === null)
    for (const r of everyLaneOwn(repo)) {
      const ended = endedSince(repo, r);
      if (ended?.last == null) continue;
      lines.push(`${r.game} ${ended.last.stage}'s end, run by the code before HM after the lanes were adopted, wrote the ${r.lane} lane free at lanes/${r.lane}.json: ${r.game}'s ${r.lane} lane is free, last ${ended.last.stage}, merged ${ended.last.merged.slice(0, 12)}`);
      writes.push(() => writeJson(recordPath(repo, r.game, r.lane), ended));
    }
  if (left.length > 0) {
    lines.push(`the shared records ${left.map((l) => `lanes/${l}.json`).join(", ")} are removed: each lane's record is its game's now`);
    writes.push(() => {
      for (const l of left) rmSync(sharedRecordPath(repo, l), { force: true });
    });
  }
  return { lines, writes };
}

/** The records under `lanes/<game>/`, with no shared lane read in: what adoption has written so far. */
function everyLaneOwn(repo: string): readonly LaneRecord[] {
  const dir = join(yardDir(repo), "lanes");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .flatMap((e) => LANES.flatMap((l) => readJson<LaneRecord>(recordPath(repo, e.name, l)) ?? []));
}

/** Adopts the shared four with the lanes lock held already (game-lanes.ts makes a lane under it). */
export function adoptHeld(repo: string): readonly string[] {
  const p = adoptPlan(repo);
  for (const w of p.writes) w();
  return p.lines;
}

/**
 * Turns the shared four lanes of a machine set up before HM into each game's own, in place (`pnpm yard stage lanes
 * --adopt`): a lane a stage holds becomes that stage's game's lane, its record whole (the stage, its branch, its base,
 * its start), its worktree where it stands; a free one becomes a spare; lanes.json keeps its settings and names the
 * folder new lanes are made in. No worktree, branch or file a stage wrote is touched, so it is safe while a lane is
 * held: the stage's agents find the same folder (`yard stage where`), and its gate and end run there. Run twice, the
 * second run finds nothing to do. `dry`: the lines alone, and nothing written. Any write of a lane record adopts
 * first, so a machine that never runs it is adopted at its first stage start or end under this code.
 */
export function adoptLanes(repo: string, o: { readonly dry?: boolean } = {}): { readonly changed: boolean; readonly lines: readonly string[] } {
  const p = o.dry === true ? adoptPlan(repo) : underLanesLock(repo, () => {
    const plan = adoptPlan(repo);
    for (const w of plan.writes) w();
    return plan;
  });
  return { changed: p.writes.length > 0, lines: p.writes.length > 0 ? p.lines : ["the lanes are each game's own already: nothing to adopt"] };
}

/** A stage's end, kept so `stage end` run again returns the same answer and only retries what is left (the push). */
export type Ended = {
  readonly stage: string;
  readonly game: string;
  readonly lanes: readonly Lane[];
  readonly branch: string;
  readonly merged: string;
  readonly pushed: boolean;
  readonly ended: string;
};
export const endedPath = (repo: string, game: string, stage: string): string => join(yardDir(repo), "ended", game, `${stage.replace(":", "-")}.json`);
export const readEnded = (repo: string, game: string, stage: string): Ended | null => readJson<Ended>(endedPath(repo, game, stage));
export const writeEnded = (repo: string, e: Ended): void => writeJson(endedPath(repo, e.game, e.stage), e);
export const clearEnded = (repo: string, game: string, stage: string): void => rmSync(endedPath(repo, game, stage), { force: true });
