// Copies of past builds, kept: each commit's yard folder once, outside the repository, for the tools that play many runs
// on a build another day too (packages/sim/bin/play-build.ts). `copyBuild` (on-build.ts) makes the copy; here it is put in
// its place in one move, so a copy that is there is whole, and of two commands that want one at once each finds one.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { removeDir } from "../../packages/tmp/src/index.ts";
import { git, sha } from "./lanes.ts";
import { type OnBuildOptions, copyBuild, linkModules } from "./on-build.ts";

/** Where the copies are kept: YARD_BUILDS, else `~/.yard/builds`. A copy is `<there>/<commit in full>/yard`, about 100 MB. */
export const buildsDir = (env: NodeJS.ProcessEnv = process.env): string => env["YARD_BUILDS"] || join(homedir(), ".yard", "builds");

export type KeptBuild = { readonly commit: string; readonly yard: string };

/** The kept copy of `commit`, made now if there is none; or why there cannot be one. */
export function keptBuild(o: Pick<OnBuildOptions, "repo" | "commit" | "yard" | "volume" | "floor"> & { readonly dir?: string }): KeptBuild | { readonly why: string } {
  const commit = sha(o.repo, o.commit);
  if (commit === null) return { why: `the commit ${o.commit} cannot be found in this repository` };
  const dir = o.dir ?? buildsDir();
  const at = join(dir, commit);
  if (!existsSync(at)) {
    sweep(dir);
    const made = copyBuild({ ...o, commit, scratch: dir });
    if ("why" in made) return made;
    try {
      renameSync(made.root, at);
    } catch (e) {
      made.remove();
      if (!existsSync(at)) throw e;
    }
  }
  linkModules(join(at, "yard"), o.yard);
  return { commit, yard: join(at, "yard") };
}

/** Half-made copies whose maker was killed: ours by their name, and an hour old, where a copy takes seconds. */
function sweep(dir: string): void {
  if (!existsSync(dir)) return void mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (f.startsWith("yard-build-") && Date.now() - statSync(join(dir, f)).mtimeMs > 3_600_000) removeDir(join(dir, f));
}

/** What a build is played from: the code, and the data beside it. */
const PLAYED = ["yard/packages", "yard/games", "yard/harness"];

/**
 * The name of the tree as it stands: its commit, and with changes to what it is played from,
 * "<commit>-dirty-<a hash of the changes>", so runs of two states of one tree are never taken for each other.
 */
export function treeBuild(repo: string): string {
  const head = sha(repo, "HEAD");
  if (head === null) throw new Error(`${repo} has no commit`);
  // Names of objects in full: short ones grow with the repository, which other checkouts add to.
  const diff = git(repo, ["diff", "--full-index", "HEAD", "--", ...PLAYED]);
  const fresh = git(repo, ["ls-files", "--others", "--exclude-standard", "--full-name", "--", ...PLAYED]).split("\n").filter((f) => f !== "");
  if (diff === "" && fresh.length === 0) return head;
  const h = createHash("sha256").update(diff);
  for (const f of fresh) h.update(`\n${f}\n`).update(readFileSync(join(repo, f)));
  return `${head}-dirty-${h.digest("hex").slice(0, 8)}`;
}
