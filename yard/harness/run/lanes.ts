// The lanes (DESIGN 2.3): one trunk, four standing worktrees (gameplay, graphics, words, harness), and a branch that
// lives for one stage. This file holds what a lane may write, the loop it runs, where its worktree is, which stage
// holds it, and the one way the runner calls git.
//
// Where things live. The lane config and the lane records are this machine's, not the game's: they hold absolute
// paths, which name the account, and the repository is public. So they live in the git common dir, which every
// worktree of the repository shares and git never commits:
//
//   <common>/yard/lanes.json             the config: the trunk, the remote, the four worktrees, the loops, the push
//   <common>/yard/lanes/<lane>.json      which stage holds the lane, or the last stage that ended there
//   <common>/yard/ended/<game>/<s>.json  a stage's end: the merged commit and whether the trunk was pushed
//   <common>/yard/trunk.lock             the local lock the trunk is fast-forwarded under

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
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

/** A git command in `cwd`. Never throws for a git failure; read `code`. */
export function gitTry(cwd: string, args: readonly string[]): GitRun {
  refuseNever(args);
  const r = spawnSync("git", args, { cwd, encoding: "utf8", env: GIT_ENV(), maxBuffer: 1 << 28 });
  return { code: r.status ?? 1, out: r.stdout ?? "", err: `${r.stderr ?? ""}${r.error ? String(r.error) : ""}` };
}

/** A git command in `cwd`; its output, or an error that names the command. */
export function git(cwd: string, args: readonly string[]): string {
  const r = gitTry(cwd, args);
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
    // The loops, the workspace's script lines and its lock: every lane runs them, so only a harness: stage changes
    // them. The workspace's member list and the root configs stay outside every lane: a game's packages are set up
    // once, by the scaffold, in the session's own commit at T0.
    harness: ["yard/harness/**", "yard/loops/**", "yard/packages/shell/**", "yard/package.json", "yard/pnpm-lock.yaml", ...checkFiles],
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
 * story, T6 style, T3 the mechanic's drafts, ...). The phase runs strictly in order (graph.ts), so no two stages
 * write there at once, and no later stage writes there.
 */
export const writesGameDocs = (stage: string): boolean => !isHarnessStage(stage) && stageOf(stage).phase === "theme";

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
  /** The four standing worktrees, absolute. */
  readonly worktrees: Readonly<Record<Lane, string>>;
  readonly loops?: Partial<Record<Lane, LoopSpec>>;
  /** How `stage end` reads the bench before each loop (bench.ts): the workload's threads, by default the worker lock's
   * slots. A test gives a small workload, a file for its best speed, and the load split it means. */
  readonly bench?: Pick<BenchOptions, "threads" | "units" | "file" | "load">;
  /** A push's time limit in seconds, and how many rejected pushes are fetched, merged and retried. */
  readonly push?: { readonly limit?: number; readonly tries?: number };
  /** Renews the art store's write token. Run before a push that carries pictures: an expired one loops (2.3). */
  readonly renew?: readonly string[] | null;
  /** Rebuilds the play copy after a merge (2.4, N4b's play server). */
  readonly play?: readonly string[] | null;
  /** Installs a lane's packages, run in its `yard/` after a merge moved a package file (stage.ts packagesMoved). Null:
   * never. Absent: `pnpm install --frozen-lockfile`. */
  readonly install?: readonly string[] | null;
  /** Command patterns of standing processes that belong to no stage (the repository's backup daemon). */
  readonly standing?: readonly string[];
  /** The most of a loop's wait for the machine's worker lock its budget forgives, in seconds (stage.ts; an hour when
   * absent). A test sets it short. */
  readonly lockWaitCap?: number;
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

export function readConfig(repo: string): LaneConfig {
  const c = readJson<LaneConfig>(configPath(repo));
  if (c === null) throw new Error(`no lanes on this machine (${configPath(repo)}); \`pnpm yard stage lanes --make <folder>\` makes the four worktrees`);
  for (const l of LANES) if (typeof c.worktrees?.[l] !== "string") throw new Error(`lanes.json names no worktree for the ${l} lane`);
  return c;
}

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
 * Makes the four standing worktrees under `folder`, each detached at the trunk, and writes the config. Run again,
 * it keeps the worktrees that exist and changes nothing else. A lane it makes gets its packages (`installIfStale`).
 */
export function makeLanes(repo: string, folder: string, opts: { readonly trunk?: string; readonly remote?: string | null } = {}): LaneConfig {
  const prior = readJson<LaneConfig>(configPath(repo));
  const trunk = opts.trunk ?? prior?.trunk ?? "main";
  if (sha(repo, trunk) === null) throw new Error(`no trunk branch '${trunk}'`);
  const remotes = git(repo, ["remote"]).split("\n").filter(Boolean);
  const remote = opts.remote !== undefined ? opts.remote : prior?.remote !== undefined ? prior.remote : remotes.includes("origin") ? "origin" : null;
  if (remote !== null && !remotes.includes(remote)) throw new Error(`no remote '${remote}'`);
  mkdirSync(folder, { recursive: true });
  const known = new Map(worktrees(repo).map((w) => [w.path, w]));
  const paths = {} as Record<Lane, string>;
  for (const lane of LANES) {
    const had = prior?.worktrees?.[lane];
    if (had !== undefined && existsSync(had) && known.has(realpathSync(had))) {
      paths[lane] = realpathSync(had);
      continue;
    }
    const path = join(realpathSync(folder), lane);
    const made = !existsSync(path);
    if (made) git(repo, ["worktree", "add", "--detach", path, trunk]);
    if (!known.has(path) && !worktrees(repo).some((w) => w.path === path)) throw new Error(`${path} exists and is not a worktree of this repository`);
    paths[lane] = path;
    if (made) {
      const r = installIfStale(prior, path, lane);
      if (r.fault !== null) throw new Error(r.fault.message);
    }
  }
  const config: LaneConfig = { ...(prior ?? {}), trunk, remote, worktrees: paths };
  writeJson(configPath(repo), config);
  return config;
}

/** Names the command that renews the art store's write token before a push that carries pictures (`renew`). */
export function setRenew(repo: string, cmd: readonly string[]): LaneConfig {
  const c = readJson<LaneConfig>(configPath(repo));
  if (c === null) throw new Error(`no lanes on this machine (${configPath(repo)}); \`pnpm yard stage lanes --make <folder>\` makes them first`);
  if (cmd.length === 0) throw new Error("--renew names a command: its words, as one argument");
  const config: LaneConfig = { ...c, renew: [...cmd] };
  writeJson(configPath(repo), config);
  return config;
}

// ---- which stage holds a lane ----------------------------------------------------------------------------------

export type Held = {
  readonly state: "held";
  readonly lane: Lane;
  readonly stage: string;
  readonly game: string;
  /** The lane whose worktree the stage works in. A stage of several lanes holds the others clean. */
  readonly primary: Lane;
  readonly branch: string;
  /** The trunk commit the branch was made from. */
  readonly base: string;
  readonly started: string;
  /** When it started by this machine's clock (milliseconds), which a run's own clock may not be: a process older than
   * this is not one the stage left (L83). */
  readonly since?: number;
  /** The last head the lane's loop passed at, so `stage end` run again does not run it twice on one head. */
  readonly looped?: string;
};
export type Free = { readonly state: "free"; readonly lane: Lane; readonly last: { readonly stage: string; readonly game: string; readonly merged: string; readonly ended: string } | null };
export type LaneRecord = Held | Free;

export const recordPath = (repo: string, lane: Lane): string => join(yardDir(repo), "lanes", `${lane}.json`);
export const readRecord = (repo: string, lane: Lane): LaneRecord => readJson<LaneRecord>(recordPath(repo, lane)) ?? { state: "free", lane, last: null };
export const writeRecord = (repo: string, r: LaneRecord): void => writeJson(recordPath(repo, r.lane), r);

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
