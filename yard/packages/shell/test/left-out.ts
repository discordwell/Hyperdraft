// A tracked file that a sparse checkout leaves out. A game's lanes are sparse: each holds `yard/`
// and, where its work needs it, its own game's art run, never another game's. A test that loads every game's client
// (choice-screens.test.ts) then cannot load a client that reads a file of its own art run: block world's reads its
// voxel manifest. Found 2026-12-21, when the Beast's words stage could not end: its lane's loop failed on block
// world's client, which no file of that stage touches. Such a game is read in its own lanes and on the trunk.
//
// Only a file the commit holds and the checkout was told to leave out counts. A file missing from the commit itself, or
// missing from a checkout that is not sparse, is a fault and stays one.

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";

/** What is asked of a checkout: its top folder, whether it is sparse, whether a file is on disk and whether HEAD holds a path. */
export type Checkout = {
  readonly top: string;
  readonly sparse: boolean;
  exists(file: string): boolean;
  /** `path` is from the repository's top, with forward slashes. */
  tracked(path: string): boolean;
};

/** The file a module loader could not find, from its error ("Failed to load url <url> (resolved id: ...) in <importer>."); null for any other error. */
export function missingFileOf(message: string): string | null {
  const m = /Failed to load url (\S+) \(resolved id: [^)]*\) in (\S+?)\. Does the file exist\?/.exec(message);
  return m === null ? null : resolve(dirname(m[2]!), m[1]!);
}

/**
 * The path, from the repository's top, of the tracked file a load failed on because this checkout is sparse and leaves
 * it out; null when the error is anything else.
 */
export function leftOutBySparse(message: string, c: Checkout): string | null {
  if (!c.sparse) return null;
  const file = missingFileOf(message);
  if (file === null || c.exists(file)) return null;
  const path = relative(c.top, file).split("\\").join("/");
  if (path === "" || path.startsWith("..")) return null;
  return c.tracked(path) ? path : null;
}

/** The checkout that holds `dir`, asked through git; null when `dir` is in no checkout. */
export function checkoutAt(dir: string): Checkout | null {
  const git = (...args: string[]) => spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  const top = git("rev-parse", "--show-toplevel");
  if (top.status !== 0) return null;
  return {
    top: top.stdout.trim(),
    sparse: git("config", "--get", "core.sparseCheckout").stdout.trim() === "true",
    exists: existsSync,
    // Asked of the tree alone: a partial clone has not got the file itself, and would go and fetch it.
    tracked: (path) => git("ls-tree", "--name-only", "--full-tree", "HEAD", path).stdout.trim() === path,
  };
}
