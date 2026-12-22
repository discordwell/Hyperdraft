// Git, the one way in: what the harness and the players' tools ask of the repository, and what is never asked of it.

import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";

/**
 * The owner's standing rules for git, held as code: never stash, reset --hard, clean or rebase; never a forced push;
 * never a change that throws work away. Every git call of the harness passes through `refuseNever`.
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
/** How long a command waits for another git process to let go of the index, in all (ms), and between tries. */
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

/** The commit at HEAD, with "+dirty" when a tracked file under `root` differs from it; "unknown" outside git. */
export function commitOf(root: string): string {
  try {
    const head = git(root, ["rev-parse", "--short=12", "HEAD"]).trim();
    const dirty = git(root, ["status", "--porcelain", "--untracked-files=no", "--", "."]).trim() !== "";
    return dirty ? `${head}+dirty` : head;
  } catch {
    return "unknown";
  }
}

/** The repository's top folder, from any folder inside it. */
export const topOf = (dir: string): string => realpathSync(git(dir, ["rev-parse", "--show-toplevel"]).trim());

/** Every worktree of the repository, this one among them. */
export const worktrees = (repo: string): readonly string[] =>
  git(repo, ["worktree", "list", "--porcelain"])
    .split("\n")
    .filter((x) => x.startsWith("worktree "))
    .map((x) => x.slice("worktree ".length));
