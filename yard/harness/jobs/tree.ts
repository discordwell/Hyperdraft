// What a one-head job's steps read, as one git tree: the working tree of the yard's checkout as it stands, committed or
// not, with the run's records left out (DESIGN 2.2's J1, F4 and F6 rows: "at one head"). The job reads it first and
// last (head.ts), and the one-head gate reads it where it runs (checks/jobs/one-head.check.ts): a result counts only
// for the tree it measured.
//
// "What the steps read" is decided by subtraction, so that it stays simple enough to be right: every file of the
// checkout a `git add -A` would take (tracked or not, ignored files left out), less the folders no step's outcome
// rests on: `yard/runs/`, the run's records (a job's result, the stages' verdicts and notes; the steps that read a run
// read it by the path the job hands them), `yard/notes/`, prose, and each game's reader cache, `yard/games/<id>/readers/`
// (the HF check, 2026-12-09: J1 and F6 run the reader stage last, after the job, on the job's build, and its answers
// sent a sound result stale; the gate's own screen checks read the cache where the gate runs). So a merge that brings
// only records leaves a result standing, and any other change, a fix after the job, the trunk's code, a file a step
// writes, is a change since.
//
// The tree is written by `git add -A` into a copy of the checkout's index in a temporary file, which leaves the
// checkout's own index alone and re-hashes only what changed since that index was written; files outside a sparse
// checkout's cone keep their entries.
//
//   node harness/jobs/tree.ts        prints "<commit> <tree>": the head and the tree as the steps would read them now

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const YARD = fileURLToPath(new URL("../../", import.meta.url));

/** The folders of the yard no step's outcome rests on, relative to the yard folder; `*` is one folder's name. */
export const RECORDS = ["runs", "notes", "games/*/readers"] as const;

export type ReadTree = { readonly commit: string; readonly tree: string };

function git(cwd: string, args: readonly string[], env?: NodeJS.ProcessEnv): string {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", env: env === undefined ? process.env : { ...process.env, ...env }, maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${(r.stderr || r.stdout).trim().split("\n").slice(-2).join(" ")}`);
  return r.stdout.trim();
}

/** The records as pathspecs from the top of the checkout that holds `yard`: each folder and everything under it. */
const recordsOf = (top: string, yard: string): string[] => RECORDS.map((r) => `:(glob)${relative(realpathSync(top), join(realpathSync(yard), r))}/**`);

/**
 * The head of the checkout that holds the yard folder `yard`, and the tree its steps read now (the head's files with
 * every uncommitted change, the records left out). Throws when `yard` is in no git checkout.
 */
export function readTree(yard: string = YARD): ReadTree {
  const top = git(yard, ["rev-parse", "--show-toplevel"]);
  const commit = git(yard, ["rev-parse", "HEAD"]);
  const index = git(top, ["rev-parse", "--git-path", "index"]);
  const dir = mkdtempSync(join(tmpdir(), "yard-tree-"));
  const tmp = join(dir, "index");
  try {
    const own = isAbsolute(index) ? index : join(top, index);
    const env = { GIT_INDEX_FILE: tmp };
    if (existsSync(own)) copyFileSync(own, tmp);
    else git(top, ["read-tree", "HEAD"], env);
    git(top, ["add", "-A", "--", ":/"], env);
    git(top, ["rm", "-r", "-q", "--cached", "--ignore-unmatch", "--", ...recordsOf(top, yard)], env);
    return { commit, tree: git(top, ["write-tree"], env) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** A commit's own tree with the records left out: what a job at that commit, on a clean checkout, would have read. */
export function treeAt(yard: string, commit: string): string {
  const top = git(yard, ["rev-parse", "--show-toplevel"]);
  const dir = mkdtempSync(join(tmpdir(), "yard-tree-"));
  try {
    const env = { GIT_INDEX_FILE: join(dir, "index") };
    git(top, ["read-tree", commit], env);
    git(top, ["rm", "-r", "-q", "--cached", "--ignore-unmatch", "--", ...recordsOf(top, yard)], env);
    return git(top, ["write-tree"], env);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Whether `a` is `b` or an ancestor of it; false for a commit this repository does not hold. */
export function isAncestor(yard: string, a: string, b: string): boolean {
  if (a === b) return true;
  return spawnSync("git", ["merge-base", "--is-ancestor", a, b], { cwd: yard }).status === 0;
}

/** The files that differ between two trees, or null when one is not in this repository. */
export function changedBetween(yard: string, a: string, b: string): readonly string[] | null {
  const r = spawnSync("git", ["diff", "--name-only", a, b], { cwd: yard, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout.split("\n").filter((l) => l !== "") : null;
}

/** The head step's last line: "<commit> <tree>"; a line of the commit alone (a result from before the tree) gives no tree. */
export function parseHeadLine(line: string): ReadTree {
  const [commit = "", tree = ""] = line.trim().split(/\s+/);
  return { commit, tree };
}

if (import.meta.main) {
  const t = readTree();
  console.log(`${t.commit} ${t.tree}`);
}
