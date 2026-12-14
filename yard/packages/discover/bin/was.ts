// The content an earlier result was read on, for a result made before changed-only measures (harness unit HZ-b): such a
// result names nothing its readings rest on, so without its content every reading would be made again once. The pack
// is looked for in the checkout's own history: the newest of the last commits that changed the game's folder whose pack
// hashes to the result's content. Each is read from git into a scratch tree beside the yard's own packages (git-ignored,
// under the lab's `was-cache/`, removed after), never into the game's folder.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Game } from "@yard/core";
import { contentHash } from "@yard/core";

/** Commits of the game's folder read back, newest first. */
export const WAS_COMMITS = 40;

export async function wasFromHistory(yard: string, gameId: string, hash: string, scratch: string): Promise<{ readonly game: Game; readonly commit: string } | null> {
  const git = (args: readonly string[]): string => execFileSync("git", ["-C", yard, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  let commits: string[];
  try {
    commits = git(["log", "--format=%H", "-n", String(WAS_COMMITS), "--", `games/${gameId}`]).split("\n").filter((x) => x !== "");
  } catch {
    return null;
  }
  const prefix = git(["rev-parse", "--show-prefix"]).trim();
  const top = git(["rev-parse", "--show-toplevel"]).trim();
  try {
    for (const sha of commits) {
      const root = join(scratch, sha.slice(0, 12));
      const here = join(root, "yard");
      if (!existsSync(join(here, "games", gameId))) {
        mkdirSync(here, { recursive: true });
        // The archive's paths start at the repository's root: the yard folder's own prefix is taken off.
        let tar: Buffer;
        try {
          tar = execFileSync("git", ["-C", top, "archive", sha, `${prefix}games/${gameId}`], { maxBuffer: 1024 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
        } catch {
          continue;
        }
        const strip = prefix.split("/").filter((p) => p !== "").length;
        const x = spawnSync("tar", ["-x", "-C", here, ...(strip === 0 ? [] : ["--strip-components", String(strip)])], { input: tar });
        if (x.status !== 0) continue;
        for (const dir of ["packages", "node_modules", "harness"]) if (!existsSync(join(here, dir))) symlinkSync(join(yard, dir), join(here, dir));
      }
      try {
        const manifest = JSON.parse(readFileSync(join(here, "games", gameId, "game.json"), "utf8")) as { readonly pack: { readonly module: string; readonly export: string } };
        const file = join(here, manifest.pack.module.replace(/^yard\//, ""));
        const game = (await import(pathToFileURL(file).href))[manifest.pack.export] as Game | undefined;
        if (game !== undefined && contentHash(game.content) === hash) return { game, commit: sha };
      } catch {
        // A pack of that commit that does not load against this tree's packages: not this one.
      }
    }
    return null;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
